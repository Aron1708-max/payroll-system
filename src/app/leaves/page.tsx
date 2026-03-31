'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout';
import { Card, CardHeader, CardTitle, CardContent, Button, Badge, Avatar, Modal, ModalFooter, Input, Select } from '@/components/ui';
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
  const [employees, setEmployees] = useState<{ id: string; firstName: string; lastName: string }[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    employeeId: '',
    leaveType: 'sick',
    startDate: '',
    endDate: '',
    reason: '',
  });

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
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const res = await fetch('/api/employees?limit=1000');
      if (res.ok) {
        const data = await res.json();
        setEmployees(data.employees || []);
      }
    } catch (error) {
      console.error('Failed to fetch employees:', error);
    }
  };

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

  const handleSubmit = async () => {
    try {
      const res = await fetch('/api/leaves', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setShowModal(false);
        setFormData({ employeeId: '', leaveType: 'sick', startDate: '', endDate: '', reason: '' });
        fetchLeaves();
      }
    } catch (error) {
      console.error('Failed to create leave:', error);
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
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="font-display text-3xl font-semibold text-text-primary">Leave Requests</h1>
              <p className="text-text-secondary mt-1">Manage employee leave requests</p>
            </div>
            <Button onClick={() => setShowModal(true)}>
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add Leave Request
            </Button>
          </div>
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

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add Leave Request">
        <div className="space-y-4">
          <Select
            id="employeeId"
            label="Employee"
            options={[
              { value: '', label: 'Select Employee' },
              ...employees.map(emp => ({
                value: emp.id,
                label: `${emp.firstName} ${emp.lastName}`
              }))
            ]}
            value={formData.employeeId}
            onChange={(e) => setFormData(prev => ({ ...prev, employeeId: e.target.value }))}
          />
          <Select
            id="leaveType"
            label="Leave Type"
            options={[
              { value: 'sick', label: 'Sick Leave' },
              { value: 'casual', label: 'Casual Leave' },
              { value: 'annual', label: 'Annual Leave' },
              { value: 'unpaid', label: 'Unpaid Leave' },
            ]}
            value={formData.leaveType}
            onChange={(e) => setFormData(prev => ({ ...prev, leaveType: e.target.value }))}
          />
          <Input
            id="startDate"
            type="date"
            label="Start Date"
            value={formData.startDate}
            onChange={(e) => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
          />
          <Input
            id="endDate"
            type="date"
            label="End Date"
            value={formData.endDate}
            onChange={(e) => setFormData(prev => ({ ...prev, endDate: e.target.value }))}
          />
          <Input
            id="reason"
            label="Reason"
            placeholder="Enter reason for leave"
            value={formData.reason}
            onChange={(e) => setFormData(prev => ({ ...prev, reason: e.target.value }))}
          />
        </div>
        <ModalFooter>
          <Button variant="outline" onClick={() => setShowModal(false)}>Cancel</Button>
          <Button onClick={handleSubmit}>Save</Button>
        </ModalFooter>
      </Modal>
    </DashboardLayout>
  );
}
