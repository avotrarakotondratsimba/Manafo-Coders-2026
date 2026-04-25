'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Plus,
  Users,
  Trophy,
  ArrowRight,
  LayoutDashboard,
} from 'lucide-react';
import {
  STATIC_WORKSPACES,
  type StaticWorkspace,
} from '@/lib/static-workspace-data';

export default function WorkspacesPage() {
  const [workspaces, setWorkspaces] =
    useState<StaticWorkspace[]>(STATIC_WORKSPACES);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newWorkspaceName, setNewWorkspaceName] = useState('');
  const [newWorkspaceDesc, setNewWorkspaceDesc] = useState('');

  function createWorkspace() {
    const name = newWorkspaceName.trim();
    if (!name) return;

    const createdAt = new Date().toISOString();
    const slug =
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'workspace';

    const workspace: StaticWorkspace = {
      id: `${slug}-${Date.now()}`,
      name,
      description: newWorkspaceDesc.trim() || null,
      owner_id: 'local-user',
      created_at: createdAt,
      updated_at: createdAt,
      member_count: 1,
      active_rewards: 0,
    };

    setWorkspaces([workspace, ...workspaces]);
    setShowCreateModal(false);
    setNewWorkspaceName('');
    setNewWorkspaceDesc('');
  }

  return (
    <div className="min-h-screen bg-background p-6 pt-24">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-title">Workspaces</h1>
            <p className="text-description mt-1">Gérez vos équipes et récompenses</p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-primary text-white rounded-xl hover:bg-button-hover transition-colors font-medium"
          >
            <Plus className="w-5 h-5" />
            Nouveau Workspace
          </button>
        </div>

        {workspaces.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
              <LayoutDashboard className="w-8 h-8 text-primary" />
            </div>
            <h2 className="text-xl font-semibold text-title mb-2">Aucun workspace</h2>
            <p className="text-description mb-6">Créez votre premier workspace pour commencer</p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-xl hover:bg-button-hover transition-colors font-medium"
            >
              <Plus className="w-5 h-5" />
              Créer un workspace
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {workspaces.map((workspace) => (
              <WorkspaceCard key={workspace.id} workspace={workspace} />
            ))}
          </div>
        )}

        {showCreateModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-card rounded-2xl p-6 w-full max-w-md shadow-xl">
              <h2 className="text-xl font-semibold text-title mb-4">
                Créer un nouveau workspace
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-title mb-1.5">
                    Nom du workspace
                  </label>
                  <input
                    type="text"
                    value={newWorkspaceName}
                    onChange={(event) => setNewWorkspaceName(event.target.value)}
                    placeholder="Mon Workspace"
                    className="auth-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-title mb-1.5">
                    Description (optionnel)
                  </label>
                  <textarea
                    value={newWorkspaceDesc}
                    onChange={(event) => setNewWorkspaceDesc(event.target.value)}
                    placeholder="Description du workspace..."
                    rows={3}
                    className="auth-input resize-none"
                  />
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 px-4 py-2.5 border border-card-border rounded-xl text-title hover:bg-background-secondary transition-colors"
                >
                  Annuler
                </button>
                <button
                  onClick={createWorkspace}
                  disabled={!newWorkspaceName.trim()}
                  className="flex-1 px-4 py-2.5 bg-primary text-white rounded-xl hover:bg-button-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <Plus className="w-5 h-5" />
                  Créer
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function WorkspaceCard({ workspace }: { workspace: StaticWorkspace }) {
  return (
    <Link
      href={`/workspace/${workspace.id}`}
      className="block p-6 bg-card border border-card-border rounded-2xl hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all group"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
          <LayoutDashboard className="w-6 h-6 text-primary" />
        </div>
        <ArrowRight className="w-5 h-5 text-description group-hover:text-primary group-hover:translate-x-1 transition-all" />
      </div>
      <h3 className="text-lg font-semibold text-title mb-1">{workspace.name}</h3>
      {workspace.description && (
        <p className="text-sm text-description mb-4 line-clamp-2">{workspace.description}</p>
      )}
      <div className="flex items-center gap-4 text-sm">
        <span className="flex items-center gap-1.5 text-description">
          <Users className="w-4 h-4" />
          {workspace.member_count} membres
        </span>
        <span className="flex items-center gap-1.5 text-description">
          <Trophy className="w-4 h-4" />
          {workspace.active_rewards} récompenses
        </span>
      </div>
    </Link>
  );
}
