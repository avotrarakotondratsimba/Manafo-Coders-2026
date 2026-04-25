import type {
  Reward,
  Workspace,
  WorkspaceMemberWithUser,
} from './types/workspace';

export type StaticWorkspace = Workspace & {
  member_count: number;
  active_rewards: number;
};

type LeaderboardMetric = 'points' | 'tasks_completed' | 'score';

const now = '2026-04-24T20:00:00.000Z';

export const STATIC_WORKSPACES: StaticWorkspace[] = [
  {
    id: 'product-team',
    name: 'Equipe Produit',
    description: 'Suivi des objectifs, points et recompenses de l equipe produit.',
    owner_id: 'local-user',
    created_at: now,
    updated_at: now,
    member_count: 5,
    active_rewards: 3,
  },
  {
    id: 'growth-team',
    name: 'Growth Squad',
    description: 'Classement mensuel pour les actions marketing et acquisition.',
    owner_id: 'local-user',
    created_at: now,
    updated_at: now,
    member_count: 4,
    active_rewards: 2,
  },
  {
    id: 'support-team',
    name: 'Support Client',
    description: 'Reconnaissance des reponses rapides et dossiers resolus.',
    owner_id: 'local-user',
    created_at: now,
    updated_at: now,
    member_count: 6,
    active_rewards: 2,
  },
];

const productMembers: WorkspaceMemberWithUser[] = [
  {
    id: 'member-amelie',
    workspace_id: 'product-team',
    user_id: 'user-amelie',
    role: 'owner',
    points: 1280,
    tasks_completed: 34,
    score: 96,
    joined_at: now,
    created_at: now,
    updated_at: now,
    rank: 1,
    user: {
      id: 'user-amelie',
      email: 'amelie@demo.local',
      first_name: 'Amelie',
      last_name: 'Diallo',
      full_name: 'Amelie Diallo',
      avatar_url: null,
    },
  },
  {
    id: 'member-nora',
    workspace_id: 'product-team',
    user_id: 'user-nora',
    role: 'admin',
    points: 1110,
    tasks_completed: 29,
    score: 91,
    joined_at: now,
    created_at: now,
    updated_at: now,
    rank: 2,
    user: {
      id: 'user-nora',
      email: 'nora@demo.local',
      first_name: 'Nora',
      last_name: 'Benali',
      full_name: 'Nora Benali',
      avatar_url: null,
    },
  },
  {
    id: 'member-yanis',
    workspace_id: 'product-team',
    user_id: 'user-yanis',
    role: 'member',
    points: 940,
    tasks_completed: 26,
    score: 87,
    joined_at: now,
    created_at: now,
    updated_at: now,
    rank: 3,
    user: {
      id: 'user-yanis',
      email: 'yanis@demo.local',
      first_name: 'Yanis',
      last_name: 'Morel',
      full_name: 'Yanis Morel',
      avatar_url: null,
    },
  },
];

const defaultMembers = productMembers.map((member, index) => ({
  ...member,
  id: `${member.id}-default-${index}`,
  workspace_id: 'growth-team',
  points: Math.max(300, member.points - 160 - index * 80),
  tasks_completed: Math.max(8, member.tasks_completed - 4 - index),
  score: Math.max(60, member.score - 5 - index),
}));

export const STATIC_MEMBERS_BY_WORKSPACE: Record<string, WorkspaceMemberWithUser[]> = {
  'product-team': productMembers,
  'growth-team': defaultMembers,
  'support-team': defaultMembers.map((member, index) => ({
    ...member,
    id: `${member.id}-support`,
    workspace_id: 'support-team',
    points: member.points + 90 - index * 35,
    tasks_completed: member.tasks_completed + 6,
  })),
};

const productRewards: Reward[] = [
  {
    id: 'reward-month',
    workspace_id: 'product-team',
    title: 'Employe du mois',
    description: 'Attribue a la personne avec le meilleur score global.',
    reward_type: 'points',
    value: 500,
    period_type: 'monthly',
    start_date: null,
    end_date: null,
    is_active: true,
    created_by: 'local-user',
    created_at: now,
    updated_at: now,
  },
  {
    id: 'reward-sprint',
    workspace_id: 'product-team',
    title: 'Sprint hero',
    description: 'Pour les livraisons critiques terminees dans la semaine.',
    reward_type: 'badge',
    value: 250,
    period_type: 'weekly',
    start_date: null,
    end_date: null,
    is_active: true,
    created_by: 'local-user',
    created_at: now,
    updated_at: now,
  },
];

export const STATIC_REWARDS_BY_WORKSPACE: Record<string, Reward[]> = {
  'product-team': productRewards,
  'growth-team': productRewards.map((reward) => ({
    ...reward,
    id: `${reward.id}-growth`,
    workspace_id: 'growth-team',
  })),
  'support-team': productRewards.map((reward) => ({
    ...reward,
    id: `${reward.id}-support`,
    workspace_id: 'support-team',
  })),
};

export function getStaticWorkspace(workspaceId: string): StaticWorkspace | null {
  return STATIC_WORKSPACES.find((workspace) => workspace.id === workspaceId) ?? null;
}

export function getStaticMembers(
  workspaceId: string,
  metric: LeaderboardMetric
): WorkspaceMemberWithUser[] {
  return [...(STATIC_MEMBERS_BY_WORKSPACE[workspaceId] ?? [])]
    .sort((left, right) => right[metric] - left[metric])
    .map((member, index) => ({ ...member, rank: index + 1 }));
}

export function getStaticRewards(workspaceId: string): Reward[] {
  return STATIC_REWARDS_BY_WORKSPACE[workspaceId] ?? [];
}
