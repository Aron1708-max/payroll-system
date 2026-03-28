'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout';
import { Card, CardHeader, CardTitle, CardContent, Badge, Avatar } from '@/components/ui';
import { formatCurrency, formatDate } from '@/lib/auth';

interface DashboardStats {
  totalEmployees: number;
  activeEmployees: number;
  pendingLeaves: number;
  totalPayroll: string;
}

interface RecentEmployee {
  id: string;
  firstName: string;
  lastName: string;
  department: string | null;
  joinDate: string | Date;
}

interface UpcomingLeave {
  id: string;
  leaveType: string;
  startDate: string | Date;
  endDate: string | Date;
  status: string;
  employee?: {
    firstName: string;
    lastName: string;
  };
}

export default function DashboardPage() {
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats>({
    totalEmployees: 0,
    activeEmployees: 0,
    pendingLeaves: 0,
    totalPayroll: '0',
  });
  const [loading, setLoading] = useState(true);
  const [recentEmployees, setRecentEmployees] = useState<RecentEmployee[]>([]);
  const [upcomingLeaves, setUpcomingLeaves] = useState<UpcomingLeave[]>([]);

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
    async function fetchDashboard() {
      try {
        const res = await fetch('/api/dashboard');
        if (res.ok) {
          const data = await res.json();
          setStats(data.stats || {
            totalEmployees: 0,
            activeEmployees: 0,
            pendingLeaves: 0,
            totalPayroll: '0',
          });
        }
      } catch (error) {
        console.error('Failed to fetch dashboard:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchDashboard();
  }, []);

  useEffect(() => {
    async function fetchRecentEmployees() {
      try {
        const params = new URLSearchParams({
          page: '1',
          limit: '5',
        });
        const res = await fetch(`/api/employees?${params}`);
        if (res.ok) {
          const data = await res.json();
          setRecentEmployees(data.employees || []);
        }
      } catch (error) {
        console.error('Failed to fetch recent employees:', error);
      }
    }

    async function fetchUpcomingLeaves() {
      try {
        const res = await fetch('/api/leaves');
        if (res.ok) {
          const data = await res.json();
          const today = new Date();
          const upcoming = (data.leaves || []).filter((leave: UpcomingLeave) => {
            const start = new Date(leave.startDate);
            return start >= today && leave.status === 'pending';
          }).slice(0, 5);
          setUpcomingLeaves(upcoming);
        }
      } catch (error) {
        console.error('Failed to fetch upcoming leaves:', error);
      }
    }

    fetchRecentEmployees();
    fetchUpcomingLeaves();
  }, []);

  const statCards = [
    {
      title: 'Total Employees',
      value: stats.totalEmployees,
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
      color: 'bg-primary/10 text-primary',
    },
    {
      title: 'Active Employees',
      value: stats.activeEmployees,
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      color: 'bg-success/10 text-success',
    },
    {
      title: 'Pending Leaves',
      value: stats.pendingLeaves,
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      color: 'bg-warning/10 text-warning',
    },
    {
      title: 'Monthly Payroll',
      value: formatCurrency(stats.totalPayroll),
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      color: 'bg-secondary/10 text-secondary',
    },
  ];

  return (
    <DashboardLayout companyName="Acme Corp" userName="John Doe">
      <div className="space-y-8">
        <div className="animate-slideUp">
          <h1 className="font-display text-3xl font-semibold text-text-primary">Dashboard</h1>
          <p className="text-text-secondary mt-1">Welcome back! Here&apos;s your overview.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.map((stat, index) => (
            <Card
              key={stat.title}
              className="animate-slideUp"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-text-secondary">{stat.title}</p>
                  <p className="font-display text-2xl font-semibold text-text-primary mt-1">
                    {loading ? '...' : stat.value}
                  </p>
                </div>
                <div className={`p-3 rounded-lg ${stat.color}`}>
                  {stat.icon}
                </div>
              </div>
            </Card>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <Card className="animate-slideUp stagger-3">
            <CardHeader>
              <CardTitle>Recent Employees</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {recentEmployees.length === 0 ? (
                <p className="text-sm text-text-secondary">No employees yet</p>
              ) : (
                recentEmployees.map((emp) => (
                  <div key={emp.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                    <div className="flex items-center gap-3">
                      <Avatar name={`${emp.firstName} ${emp.lastName}`} size="sm" />
                      <div>
                        <p className="text-sm font-medium text-text-primary">
                          {emp.firstName} {emp.lastName}
                        </p>
                        <p className="text-xs text-text-muted">{emp.department || 'No department'}</p>
                      </div>
                    </div>
                    <Badge variant="outline">
                      {emp.joinDate ? formatDate(emp.joinDate) : '-'}
                    </Badge>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card className="animate-slideUp stagger-4">
            <CardHeader>
              <CardTitle>Upcoming Leaves</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {upcomingLeaves.length === 0 ? (
                <p className="text-sm text-text-secondary">No upcoming leaves</p>
              ) : (
                upcomingLeaves.map((leave) => (
                  <div key={leave.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                    <div>
                      <p className="text-sm font-medium text-text-primary">
                        {leave.employee?.firstName} {leave.employee?.lastName}
                      </p>
                      <p className="text-xs text-text-muted">{leave.leaveType}</p>
                    </div>
                    <Badge variant="warning">
                      {formatDate(leave.startDate)} - {formatDate(leave.endDate)}
                    </Badge>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
