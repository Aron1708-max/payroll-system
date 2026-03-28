'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout';
import { Card, Button, Badge, Avatar } from '@/components/ui';
import { formatCurrency, formatDate } from '@/lib/auth';

interface Employee {
  id: string;
  employeeId: string;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
  designation: string | null;
  department: string | null;
  joinDate: string;
  salaryType: string;
  baseSalary: string;
  bankName: string | null;
  bankAccount: string | null;
  aadharCard: string | null;
  panCard: string | null;
  status: string;
}

export default function EmployeeDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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
    async function fetchEmployee() {
      if (!params.id) return;
      
      try {
        const res = await fetch(`/api/employees/${params.id}`);
        if (res.ok) {
          const data = await res.json();
          setEmployee(data.employee);
        } else {
          setError('Employee not found');
        }
      } catch {
        setError('Failed to load employee');
      } finally {
        setLoading(false);
      }
    }

    fetchEmployee();
  }, [params.id]);

  const statusColors: Record<string, 'success' | 'warning' | 'error'> = {
    active: 'success',
    inactive: 'warning',
    terminated: 'error',
  };

  if (loading) {
    return (
      <DashboardLayout companyName="Acme Corp" userName="John Doe">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
        </div>
      </DashboardLayout>
    );
  }

  if (error || !employee) {
    return (
      <DashboardLayout companyName="Acme Corp" userName="John Doe">
        <div className="text-center py-12">
          <p className="text-text-secondary mb-4">{error || 'Employee not found'}</p>
          <Link href="/employees">
            <Button variant="outline">Back to Employees</Button>
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout companyName="Acme Corp" userName="John Doe">
      <div className="space-y-6">
        <div className="flex items-center gap-4 animate-slideUp">
          <Link href="/employees" className="p-2 hover:bg-surface-alt rounded-lg transition-colors">
            <svg className="w-5 h-5 text-text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
          <div>
            <h1 className="font-display text-3xl font-semibold text-text-primary">
              {employee.firstName} {employee.lastName}
            </h1>
            <p className="text-text-secondary mt-1">Employee Details</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="animate-slideUp stagger-1">
            <div className="flex flex-col items-center text-center">
              <Avatar name={`${employee.firstName} ${employee.lastName}`} size="xl" />
              <h2 className="mt-4 text-xl font-semibold text-text-primary">
                {employee.firstName} {employee.lastName}
              </h2>
              <p className="text-text-secondary">{employee.designation || 'No designation'}</p>
              <div className="mt-4">
                <Badge variant={statusColors[employee.status] || 'default'}>
                  {employee.status}
                </Badge>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-border space-y-4">
              <div>
                <p className="text-xs text-text-muted uppercase">Employee ID</p>
                <p className="text-sm font-mono text-text-primary">{employee.employeeId}</p>
              </div>
              <div>
                <p className="text-xs text-text-muted uppercase">Department</p>
                <p className="text-sm text-text-primary">{employee.department || '-'}</p>
              </div>
              <div>
                <p className="text-xs text-text-muted uppercase">Join Date</p>
                <p className="text-sm text-text-primary">{formatDate(employee.joinDate)}</p>
              </div>
            </div>
          </Card>

          <div className="lg:col-span-2 space-y-6">
            <Card className="animate-slideUp stagger-2">
              <h3 className="text-lg font-semibold text-text-primary mb-4">Contact Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-text-muted uppercase">Email</p>
                  <p className="text-sm text-text-primary">{employee.email || '-'}</p>
                </div>
                <div>
                  <p className="text-xs text-text-muted uppercase">Phone</p>
                  <p className="text-sm text-text-primary">{employee.phone || '-'}</p>
                </div>
              </div>
            </Card>

            <Card className="animate-slideUp stagger-3">
              <h3 className="text-lg font-semibold text-text-primary mb-4">Salary Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-text-muted uppercase">Base Salary</p>
                  <p className="text-sm font-medium text-text-primary">
                    {formatCurrency(employee.baseSalary)}
                    <span className="text-text-muted font-normal text-xs ml-1">/{employee.salaryType}</span>
                  </p>
                </div>
              </div>
            </Card>

            <Card className="animate-slideUp stagger-4">
              <h3 className="text-lg font-semibold text-text-primary mb-4">Bank & ID Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-text-muted uppercase">Bank Name</p>
                  <p className="text-sm text-text-primary">{employee.bankName || '-'}</p>
                </div>
                <div>
                  <p className="text-xs text-text-muted uppercase">Bank Account</p>
                  <p className="text-sm text-text-primary font-mono">{employee.bankAccount || '-'}</p>
                </div>
                <div>
                  <p className="text-xs text-text-muted uppercase">Aadhar Card</p>
                  <p className="text-sm text-text-primary font-mono">{employee.aadharCard || '-'}</p>
                </div>
                <div>
                  <p className="text-xs text-text-muted uppercase">PAN Card</p>
                  <p className="text-sm text-text-primary font-mono">{employee.panCard || '-'}</p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
