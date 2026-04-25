// =============================================================================
// Workspace Dashboard Types
// =============================================================================

export type WorkspaceRole = 'owner' | 'admin' | 'member';

export type RewardPeriod = 'weekly' | 'monthly' | 'custom';

export type RewardType = 'points' | 'badge' | 'certificate' | 'prize';

// -----------------------------------------------------------------------------
// Workspace Types
// -----------------------------------------------------------------------------
export interface Workspace {
  id: string;
  name: string;
  description: string | null;
  owner_id: string;
  created_at: string;
  updated_at: string;
}

export interface WorkspaceWithMembers extends Workspace {
  members: WorkspaceMemberWithUser[];
  member_count: number;
  active_rewards: number;
}

// -----------------------------------------------------------------------------
// Member Types
// -----------------------------------------------------------------------------
export interface WorkspaceMember {
  id: string;
  workspace_id: string;
  user_id: string;
  role: WorkspaceRole;
  points: number;
  tasks_completed: number;
  score: number;
  joined_at: string;
  created_at: string;
  updated_at: string;
}

export interface UserInfo {
  id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  full_name: string | null;
  avatar_url: string | null;
}

export interface WorkspaceMemberWithUser extends WorkspaceMember {
  user: UserInfo;
  rank?: number;
}

// -----------------------------------------------------------------------------
// Reward Types
// -----------------------------------------------------------------------------
export interface Reward {
  id: string;
  workspace_id: string;
  title: string;
  description: string | null;
  reward_type: RewardType;
  value: number;
  period_type: RewardPeriod;
  start_date: string | null;
  end_date: string | null;
  is_active: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface RewardWithAssignments extends Reward {
  assignments: RewardAssignment[];
  winner?: WorkspaceMemberWithUser;
}

export interface RewardAssignment {
  id: string;
  reward_id: string;
  member_id: string;
  assigned_by: string;
  assigned_at: string;
  notes: string | null;
  member?: WorkspaceMemberWithUser;
}

// -----------------------------------------------------------------------------
// Dashboard Stats
// -----------------------------------------------------------------------------
export interface WorkspaceDashboardStats {
  total_members: number;
  best_employee: WorkspaceMemberWithUser | null;
  active_rewards: number;
  current_period: string;
  top_members: WorkspaceMemberWithUser[];
}

// -----------------------------------------------------------------------------
// Form Types
// -----------------------------------------------------------------------------
export interface CreateRewardFormData {
  title: string;
  description: string;
  reward_type: RewardType;
  value: number;
  period_type: RewardPeriod;
  start_date: string;
  end_date: string;
  is_active: boolean;
}

export interface CreateWorkspaceFormData {
  name: string;
  description: string;
}

export interface AssignRewardFormData {
  member_id: string;
  notes: string;
}

// -----------------------------------------------------------------------------
// API Response Types
// -----------------------------------------------------------------------------
export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

// -----------------------------------------------------------------------------
// Leaderboard Types
// -----------------------------------------------------------------------------
export interface LeaderboardEntry {
  rank: number;
  member: WorkspaceMemberWithUser;
  metric: 'points' | 'tasks_completed' | 'score';
  value: number;
}

// -----------------------------------------------------------------------------
// Filter Types
// -----------------------------------------------------------------------------
export interface LeaderboardFilters {
  period?: RewardPeriod;
  start_date?: string;
  end_date?: string;
  metric?: 'points' | 'tasks_completed' | 'score';
}

export interface RewardFilters {
  period_type?: RewardPeriod;
  is_active?: boolean;
  workspace_id?: string;
}