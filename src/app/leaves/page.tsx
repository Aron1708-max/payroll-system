'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout';
import { Card, CardHeader, CardTitle, CardContent, Button, Badge, Avatar } from '@/components/ui';
import { formatDate } from '@/lib/auth';

interface LeaveRequest {
  id: string;
  leaveType: string;
  startDate: Date;
  endDate: Date;
  days: string;
  reason: string | null;
  status: string;
  employee?: {
    firstName: string;
    lastName: string;
  };
}

export default function LeavesPage() {
  const router = useRouter();
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch('/api/auth/me');
        if (!res.ok) {
          router.push('/');
        }
      } catch {
        router.push('/');
      }
    }
    checkAuth();
  }, [router]);

  useEffect(() => {
    fetchLeaves();
  }, []);

  const fetchLeaves = async () => {
    try {
      const res = await fetch('/api/leaves');
      if (res.ok) {
        const data = await res.json();
        setLeaves(data.leaves);
      }
    } catch (error) {
      console.error('Failed to fetch leaves:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id: string, status: 'approved' | 'rejected') => {
    try {
      const res = await fetch(`/api/leaves/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });

      if (res.ok) {
        fetchLeaves();
      }
    } catch (error) {
      console.error('Failed to update leave:', error);
    }
  };

  const statusColors: Record<string, 'success' | 'warning' | 'error'> = {
    pending: 'warning',
    approved: 'success',
    rejected: 'error',
  };

  const typeLabels: Record<string, string> = {
    sick: 'Sick Leave',
    casual: 'Casual Leave',
    annual: 'Annual Leave',
    unpaid: 'Unpaid Leave',
  };

  const pendingLeaves = leaves.filter(l => l.status === 'pending');

  return (
    <DashboardLayout companyName="Acme Corp" userName="John Doe">
      <div className="space-y-6">
        <div className="animate-slideUp">
          <h1 className="font-display text-3xl font-semibold text-text-primary">Leave Requests</h1>
          <p className="text-text-secondary mt-1">Manage employee leave requests</p>
        </div>

        <div className="grid md:grid-cols-4 gap-4 animate-slideUp stagger-1">
          <Card>
            <div className="text-center">
              <p className="text-sm text-text-secondary">Pending</p>
              <p className="font-display text-2xl font-semibold text-warning mt-1">{pendingLeaves.length}</p>
            </div>
          </Card>
          <Card>
            <div className="text-center">
              <p className="text-sm text-text-secondary">Approved</p>
              <p className="font-display text-2xl font-semibold text-success mt-1">
                {leaves.filter(l => l.status === 'approved').length}
              </p>
            </div>
          </Card>
          <Card>
            <div className="text-center">
              <p className="text-sm text-text-secondary">Rejected</p>
              <p className="font-display text-2xl font-semibold text-error mt-1">
                {leaves.filter(l => l.status === 'rejected').length}
              </p>
            </div>
          </Card>
          <Card>
            <div className="text-center">
              <p className="text-sm text-text-secondary">This Month</p>
              <p className="font-display text-2xl font-semibold text-primary mt-1">
                {leaves.reduce((sum, l) => sum + parseFloat(l.days || '0'), 0)}
              </p>
            </div>
          </Card>
        </div>

        <Card className="animate-slideUp stagger-2">
          <CardHeader>
            <CardTitle>Leave Requests</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
              </div>
            ) : leaves.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-text-secondary">No leave requests</p>
              </div>
            ) : (
              <div className="space-y-4">
                {leaves.map((leave) => (
                  <div key={leave.id} className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-surface-alt/50 transition-colors">
                    <div className="flex items-center gap-4">
                      <Avatar name={`${leave.employee?.firstName} ${leave.employee?.lastName}`} />
                      <div>
                        <p className="font-medium text-text-primary">
                          {leave.employee?.firstName} {leave.employee?.lastName}
                        </p>
                        <p className="text-sm text-text-muted">{typeLabels[leave.leaveType]}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-sm text-text-primary">{formatDate(leave.startDate)} - {formatDate(leave.endDate)}</p>
                        <p className="text-xs text-text-muted">{leave.days} days</p>
                      </div>
                      <Badge variant={statusColors[leave.status]}>{leave.status}</Badge>
                      {leave.status === 'pending' && (
                        <div className="flex gap-2">
                          <Button size="sm" onClick={() => handleStatusChange(leave.id, 'approved')}>
                            Approve
                          </Button>
                          <Button size="sm" variant="danger" onClick={() => handleStatusChange(leave.id, 'rejected')}>
                            Reject
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
