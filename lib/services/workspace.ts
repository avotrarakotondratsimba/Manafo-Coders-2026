// =============================================================================
// Workspace Service - Supabase Database Operations
// =============================================================================
import { supabase } from '../supabase';
import type {
  Workspace,
  WorkspaceWithMembers,
  WorkspaceMember,
  WorkspaceMemberWithUser,
  Reward,
  RewardWithAssignments,
  RewardAssignment,
  WorkspaceDashboardStats,
  CreateRewardFormData,
  CreateWorkspaceFormData,
  AssignRewardFormData,
  LeaderboardEntry,
  LeaderboardFilters,
  RewardPeriod,
  UserInfo,
} from '../types/workspace';

// -----------------------------------------------------------------------------
// Helper Functions
// -----------------------------------------------------------------------------

/**
 * Get current user ID from Supabase auth
 */
async function getCurrentUserId(): Promise<string | null> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user?.id ?? null;
}

/**
 * Fetch user info from auth.users
 */
async function fetchUserInfo(userId: string): Promise<UserInfo | null> {
  const { data: userData, error } = await supabase.auth.getUser(userId);
  
  if (error || !userData?.user) return null;
  
  const user = userData.user;
  const metadata = user.user_metadata || {};
  
  return {
    id: user.id,
    email: user.email || '',
    first_name: metadata.first_name || null,
    last_name: metadata.last_name || null,
    full_name: metadata.full_name || `${metadata.first_name || ''} ${metadata.last_name || ''}`.trim(),
    avatar_url: metadata.avatar_url || null,
  };
}

/**
 * Transform workspace member with user info
 */
async function transformMemberWithUser(
  member: WorkspaceMember
): Promise<WorkspaceMemberWithUser> {
  const user = await fetchUserInfo(member.user_id);
  return {
    ...member,
    user: user || {
      id: member.user_id,
      email: '',
      first_name: null,
      last_name: null,
      full_name: 'Unknown User',
      avatar_url: null,
    },
  };
}

// -----------------------------------------------------------------------------
// Workspace Operations
// -----------------------------------------------------------------------------

/**
 * Create a new workspace
 */
export async function createWorkspace(
  data: CreateWorkspaceFormData
): Promise<{ data: Workspace | null; error: string | null }> {
  const ownerId = await getCurrentUserId();
  if (!ownerId) {
    return { data: null, error: 'Authentication required' };
  }

  const { data: workspace, error } = await supabase
    .from('workspaces')
    .insert({
      name: data.name,
      description: data.description,
      owner_id: ownerId,
    })
    .select()
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  // Automatically add owner as a member
  await supabase.from('workspace_members').insert({
    workspace_id: workspace.id,
    user_id: ownerId,
    role: 'owner',
    points: 0,
    tasks_completed: 0,
    score: 0,
  });

  return { data: workspace, error: null };
}

/**
 * Get all workspaces for current user (as owner)
 */
export async function getWorkspaces(): Promise<{
  data: Workspace[] | null;
  error: string | null;
}> {
  const ownerId = await getCurrentUserId();
  if (!ownerId) {
    return { data: null, error: 'Authentication required' };
  }

  const { data, error } = await supabase
    .from('workspaces')
    .select('*')
    .eq('owner_id', ownerId)
    .order('created_at', { ascending: false });

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data || [], error: null };
}

/**
 * Get workspace by ID (only if owner)
 */
export async function getWorkspaceById(
  workspaceId: string
): Promise<{ data: Workspace | null; error: string | null }> {
  const ownerId = await getCurrentUserId();
  if (!ownerId) {
    return { data: null, error: 'Authentication required' };
  }

  const { data, error } = await supabase
    .from('workspaces')
    .select('*')
    .eq('id', workspaceId)
    .eq('owner_id', ownerId)
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  return { data, error: null };
}

/**
 * Get workspace with members
 */
export async function getWorkspaceWithMembers(
  workspaceId: string
): Promise<{ data: WorkspaceWithMembers | null; error: string | null }> {
  const ownerId = await getCurrentUserId();
  if (!ownerId) {
    return { data: null, error: 'Authentication required' };
  }

  // Get workspace
  const { data: workspace, error: workspaceError } = await supabase
    .from('workspaces')
    .select('*')
    .eq('id', workspaceId)
    .eq('owner_id', ownerId)
    .single();

  if (workspaceError) {
    return { data: null, error: workspaceError.message };
  }

  // Get members
  const { data: members, error: membersError } = await supabase
    .from('workspace_members')
    .select('*')
    .eq('workspace_id', workspaceId)
    .order('points', { ascending: false });

  if (membersError) {
    return { data: null, error: membersError.message };
  }

  // Transform members with user info
  const membersWithUser = await Promise.all(
    (members || []).map(async (member, index) => {
      const transformed = await transformMemberWithUser(member);
      return { ...transformed, rank: index + 1 };
    })
  );

  // Get active rewards count
  const { count: activeRewards } = await supabase
    .from('rewards')
    .select('*', { count: 'exact', head: true })
    .eq('workspace_id', workspaceId)
    .eq('is_active', true);

  return {
    data: {
      ...workspace,
      members: membersWithUser,
      member_count: membersWithUser.length,
      active_rewards: activeRewards || 0,
    },
    error: null,
  };
}

/**
 * Update workspace
 */
export async function updateWorkspace(
  workspaceId: string,
  data: Partial<CreateWorkspaceFormData>
): Promise<{ data: Workspace | null; error: string | null }> {
  const ownerId = await getCurrentUserId();
  if (!ownerId) {
    return { data: null, error: 'Authentication required' };
  }

  const { data: workspace, error } = await supabase
    .from('workspaces')
    .update({
      name: data.name,
      description: data.description,
      updated_at: new Date().toISOString(),
    })
    .eq('id', workspaceId)
    .eq('owner_id', ownerId)
    .select()
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: workspace, error: null };
}

// -----------------------------------------------------------------------------
// Member Operations
// -----------------------------------------------------------------------------

/**
 * Add member to workspace
 */
export async function addMember(
  workspaceId: string,
  userEmail: string
): Promise<{ data: WorkspaceMember | null; error: string | null }> {
  const ownerId = await getCurrentUserId();
  if (!ownerId) {
    return { data: null, error: 'Authentication required' };
  }

  // Verify workspace ownership
  const { data: workspace, error: workspaceError } = await supabase
    .from('workspaces')
    .select('id')
    .eq('id', workspaceId)
    .eq('owner_id', ownerId)
    .single();

  if (workspaceError || !workspace) {
    return { data: null, error: 'Workspace not found or access denied' };
  }

  // Find user by email (need to query auth)
  // Note: In production, you'd have a users table or use admin API
  // For now, we'll return an error asking for user ID
  return {
    data: null,
    error: 'Please provide user ID instead of email. User lookup requires admin access.',
  };
}

/**
 * Add member by user ID
 */
export async function addMemberById(
  workspaceId: string,
  userId: string
): Promise<{ data: WorkspaceMember | null; error: string | null }> {
  const ownerId = await getCurrentUserId();
  if (!ownerId) {
    return { data: null, error: 'Authentication required' };
  }

  const { data: member, error } = await supabase
    .from('workspace_members')
    .insert({
      workspace_id: workspaceId,
      user_id: userId,
      role: 'member',
      points: 0,
      tasks_completed: 0,
      score: 0,
    })
    .select()
    .single();

  if (error) {
    // Check if already exists
    if (error.code === '23505') {
      return { data: null, error: 'User is already a member of this workspace' };
    }
    return { data: null, error: error.message };
  }

  return { data: member, error: null };
}

/**
 * Update member stats
 */
export async function updateMemberStats(
  memberId: string,
  data: {
    points?: number;
    tasks_completed?: number;
    score?: number;
    role?: string;
  }
): Promise<{ data: WorkspaceMember | null; error: string | null }> {
  const ownerId = await getCurrentUserId();
  if (!ownerId) {
    return { data: null, error: 'Authentication required' };
  }

  const { data: member, error } = await supabase
    .from('workspace_members')
    .update({
      ...data,
      updated_at: new Date().toISOString(),
    })
    .eq('id', memberId)
    .select()
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: member, error: null };
}

/**
 * Remove member from workspace
 */
export async function removeMember(
  memberId: string
): Promise<{ data: null; error: string | null }> {
  const ownerId = await getCurrentUserId();
  if (!ownerId) {
    return { data: null, error: 'Authentication required' };
  }

  // Get member workspace_id
  const { data: member, error: memberError } = await supabase
    .from('workspace_members')
    .select('workspace_id, role')
    .eq('id', memberId)
    .single();

  if (memberError || !member) {
    return { data: null, error: 'Member not found' };
  }

  // Don't allow removing owner
  if (member.role === 'owner') {
    return { data: null, error: 'Cannot remove workspace owner' };
  }

  // Verify workspace ownership
  const { data: workspace, error: workspaceError } = await supabase
    .from('workspaces')
    .select('id')
    .eq('id', member.workspace_id)
    .eq('owner_id', ownerId)
    .single();

  if (workspaceError || !workspace) {
    return { data: null, error: 'Access denied' };
  }

  const { error } = await supabase
    .from('workspace_members')
    .delete()
    .eq('id', memberId);

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: null, error: null };
}

// -----------------------------------------------------------------------------
// Reward Operations
// -----------------------------------------------------------------------------

/**
 * Create a new reward
 */
export async function createReward(
  workspaceId: string,
  data: CreateRewardFormData
): Promise<{ data: Reward | null; error: string | null }> {
  const ownerId = await getCurrentUserId();
  if (!ownerId) {
    return { data: null, error: 'Authentication required' };
  }

  const { data: reward, error } = await supabase
    .from('rewards')
    .insert({
      workspace_id: workspaceId,
      title: data.title,
      description: data.description || null,
      reward_type: data.reward_type,
      value: data.value,
      period_type: data.period_type,
      start_date: data.start_date || null,
      end_date: data.end_date || null,
      is_active: data.is_active,
      created_by: ownerId,
    })
    .select()
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: reward, error: null };
}

/**
 * Get rewards for workspace
 */
export async function getRewards(
  workspaceId: string,
  filters?: {
    period_type?: RewardPeriod;
    is_active?: boolean;
  }
): Promise<{ data: Reward[] | null; error: string | null }> {
  const ownerId = await getCurrentUserId();
  if (!ownerId) {
    return { data: null, error: 'Authentication required' };
  }

  let query = supabase
    .from('rewards')
    .select('*')
    .eq('workspace_id', workspaceId);

  if (filters?.period_type) {
    query = query.eq('period_type', filters.period_type);
  }
  if (filters?.is_active !== undefined) {
    query = query.eq('is_active', filters.is_active);
  }

  const { data, error } = await query.order('created_at', { ascending: false });

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data || [], error: null };
}

/**
 * Update reward
 */
export async function updateReward(
  rewardId: string,
  data: Partial<CreateRewardFormData>
): Promise<{ data: Reward | null; error: string | null }> {
  const ownerId = await getCurrentUserId();
  if (!ownerId) {
    return { data: null, error: 'Authentication required' };
  }

  const { data: reward, error } = await supabase
    .from('rewards')
    .update({
      title: data.title,
      description: data.description,
      reward_type: data.reward_type,
      value: data.value,
      period_type: data.period_type,
      start_date: data.start_date,
      end_date: data.end_date,
      is_active: data.is_active,
      updated_at: new Date().toISOString(),
    })
    .eq('id', rewardId)
    .select()
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: reward, error: null };
}

/**
 * Delete reward
 */
export async function deleteReward(
  rewardId: string
): Promise<{ data: null; error: string | null }> {
  const ownerId = await getCurrentUserId();
  if (!ownerId) {
    return { data: null, error: 'Authentication required' };
  }

  const { error } = await supabase
    .from('rewards')
    .delete()
    .eq('id', rewardId);

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: null, error: null };
}

// -----------------------------------------------------------------------------
// Reward Assignment Operations
// -----------------------------------------------------------------------------

/**
 * Assign reward to member
 */
export async function assignReward(
  rewardId: string,
  data: AssignRewardFormData
): Promise<{ data: RewardAssignment | null; error: string | null }> {
  const ownerId = await getCurrentUserId();
  if (!ownerId) {
    return { data: null, error: 'Authentication required' };
  }

  const { data: assignment, error } = await supabase
    .from('reward_assignments')
    .insert({
      reward_id: rewardId,
      member_id: data.member_id,
      assigned_by: ownerId,
      notes: data.notes || null,
    })
    .select()
    .single();

  if (error) {
    if (error.code === '23505') {
      return { data: null, error: 'This reward has already been assigned to this member' };
    }
    return { data: null, error: error.message };
  }

  return { data: assignment, error: null };
}

/**
 * Get assignments for a reward
 */
export async function getRewardAssignments(
  rewardId: string
): Promise<{ data: RewardAssignment[] | null; error: string | null }> {
  const { data, error } = await supabase
    .from('reward_assignments')
    .select('*')
    .eq('reward_id', rewardId);

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data || [], error: null };
}

/**
 * Remove reward assignment
 */
export async function removeRewardAssignment(
  assignmentId: string
): Promise<{ data: null; error: string | null }> {
  const { error } = await supabase
    .from('reward_assignments')
    .delete()
    .eq('id', assignmentId);

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: null, error: null };
}

// -----------------------------------------------------------------------------
// Dashboard Stats
// -----------------------------------------------------------------------------

/**
 * Get workspace dashboard stats
 */
export async function getWorkspaceDashboardStats(
  workspaceId: string
): Promise<{ data: WorkspaceDashboardStats | null; error: string | null }> {
  const ownerId = await getCurrentUserId();
  if (!ownerId) {
    return { data: null, error: 'Authentication required' };
  }

  // Verify workspace ownership
  const { data: workspace, error: workspaceError } = await supabase
    .from('workspaces')
    .select('id')
    .eq('id', workspaceId)
    .eq('owner_id', ownerId)
    .single();

  if (workspaceError || !workspace) {
    return { data: null, error: 'Workspace not found or access denied' };
  }

  // Get members count
  const { count: totalMembers } = await supabase
    .from('workspace_members')
    .select('*', { count: 'exact', head: true })
    .eq('workspace_id', workspaceId);

  // Get members ordered by points
  const { data: members, error: membersError } = await supabase
    .from('workspace_members')
    .select('*')
    .eq('workspace_id', workspaceId)
    .order('points', { ascending: false })
    .limit(10);

  if (membersError) {
    return { data: null, error: membersError.message };
  }

  // Transform members with user info
  const membersWithUser = await Promise.all(
    (members || []).map(async (member, index) => {
      const transformed = await transformMemberWithUser(member);
      return { ...transformed, rank: index + 1 };
    })
  );

  // Get best employee (first in sorted list)
  const bestEmployee = membersWithUser[0] || null;

  // Get active rewards count
  const { count: activeRewards } = await supabase
    .from('rewards')
    .select('*', { count: 'exact', head: true })
    .eq('workspace_id', workspaceId)
    .eq('is_active', true);

  // Determine current period
  const now = new Date();
  const dayOfWeek = now.getDay();
  const dayOfMonth = now.getDate();
  let currentPeriod = 'monthly';
  if (dayOfWeek === 0 || dayOfWeek === 6) {
    currentPeriod = 'weekly';
  }

  return {
    data: {
      total_members: totalMembers || 0,
      best_employee: bestEmployee,
      active_rewards: activeRewards || 0,
      current_period: currentPeriod,
      top_members: membersWithUser,
    },
    error: null,
  };
}

// -----------------------------------------------------------------------------
// Leaderboard
// -----------------------------------------------------------------------------

/**
 * Get leaderboard for workspace
 */
export async function getLeaderboard(
  workspaceId: string,
  filters?: LeaderboardFilters
): Promise<{ data: LeaderboardEntry[] | null; error: string | null }> {
  const ownerId = await getCurrentUserId();
  if (!ownerId) {
    return { data: null, error: 'Authentication required' };
  }

  // Verify workspace ownership
  const { data: workspace, error: workspaceError } = await supabase
    .from('workspaces')
    .select('id')
    .eq('id', workspaceId)
    .eq('owner_id', ownerId)
    .single();

  if (workspaceError || !workspace) {
    return { data: null, error: 'Workspace not found or access denied' };
  }

  // Determine sort column based on metric
  const metric = filters?.metric || 'points';

  const { data: members, error } = await supabase
    .from('workspace_members')
    .select('*')
    .eq('workspace_id', workspaceId)
    .order(metric, { ascending: false });

  if (error) {
    return { data: null, error: error.message };
  }

  // Transform members with user info and add rank
  const leaderboard = await Promise.all(
    (members || []).map(async (member, index) => {
      const transformed = await transformMemberWithUser(member);
      return {
        rank: index + 1,
        member: transformed,
        metric: metric as 'points' | 'tasks_completed' | 'score',
        value: member[metric] || 0,
      };
    })
  );

  return { data: leaderboard, error: null };
}
