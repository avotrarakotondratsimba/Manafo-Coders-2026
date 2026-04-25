'use client';

import { useParams } from 'next/navigation';
import AdminDashboard from '@/components/dashboard/AdminDashboard';

export default function WorkspaceDashboardPage() {
  const params = useParams();
  const workspaceId = String(params.id);

  return (
    <div className="min-h-screen pt-24 bg-background">
      <AdminDashboard workspaceId={workspaceId} />
    </div>
  );
}
