'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { DashboardLayout } from '@/components/layout';
import { Card, CardHeader, CardTitle, CardContent, Button, Badge } from '@/components/ui';
import { formatCurrency, formatDate } from '@/lib/auth';

interface PayrollRun {
  id: string;
  payrollMonth: Date;
  totalEmployees: number;
  totalGross: string;
  totalDeductions: string;
  totalNet: string;
  status: string;
  processedAt: Date | null;
  createdAt: Date;
}

interface PayrollItem {
  id: string;
  employeeId: string;
  baseSalary: string;
  overtimePay: string;
  bonuses: string;
  allowances: string;
  grossSalary: string;
  taxDeduction: string;
  providentFund: string;
  insurance: string;
  otherDeductions: string;
  totalDeductions: string;
  netSalary: string;
  firstName: string;
  lastName: string;
  empEmployeeId: string;
}

export default function PayrollDetailPage() {
  const router = useRouter();
  const params = useParams();
  const payrollRunId = params.id as string;
  
  const [payrollRun, setPayrollRun] = useState<PayrollRun | null>(null);
  const [items, setItems] = useState<PayrollItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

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
    if (payrollRunId) {
      fetchPayrollRun();
    }
  }, [payrollRunId]);

  const fetchPayrollRun = async () => {
    try {
      const res = await fetch(`/api/payroll/${payrollRunId}`);
      if (res.ok) {
        const data = await res.json();
        setPayrollRun(data.payrollRun);
        setItems(data.items || []);
      }
    } catch (error) {
      console.error('Failed to fetch payroll run:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (newStatus: string) => {
    setProcessing(true);
    try {
      const res = await fetch(`/api/payroll/${payrollRunId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        const data = await res.json();
        setPayrollRun(data.payrollRun);
        if (data.items) {
          setItems(data.items);
        }
        if (newStatus === 'processing') {
          fetchPayrollRun();
        }
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to update status');
      }
    } catch (error) {
      console.error('Failed to update status:', error);
    } finally {
      setProcessing(false);
    }
  };

  const statusColors: Record<string, 'success' | 'warning' | 'info'> = {
    draft: 'warning',
    processing: 'info',
    completed: 'success',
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

  if (!payrollRun) {
    return (
      <DashboardLayout companyName="Acme Corp" userName="John Doe">
        <div className="text-center py-12">
          <p className="text-text-secondary">Payroll run not found</p>
          <Link href="/payroll">
            <Button variant="outline" className="mt-4">Back to Payroll</Button>
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout companyName="Acme Corp" userName="John Doe">
      <div className="space-y-6">
        <div className="flex items-center justify-between animate-slideUp">
          <div className="flex items-center gap-4">
            <Link href="/payroll">
              <Button variant="ghost" size="sm">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Back
              </Button>
            </Link>
            <div>
              <h1 className="font-display text-2xl font-semibold text-text-primary">
                {new Date(payrollRun.payrollMonth).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
              </h1>
              <p className="text-text-secondary mt-1">Payroll Details</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant={statusColors[payrollRun.status]} className="text-sm px-3 py-1">
              {payrollRun.status.charAt(0).toUpperCase() + payrollRun.status.slice(1)}
            </Badge>
            {payrollRun.status === 'draft' && (
              <Button onClick={() => handleStatusUpdate('processing')} loading={processing}>
                Process Payroll
              </Button>
            )}
            {payrollRun.status === 'processing' && (
              <Button onClick={() => handleStatusUpdate('completed')} loading={processing}>
                Mark as Completed
              </Button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 animate-slideUp stagger-1">
          <Card>
            <CardContent className="pt-4">
              <p className="text-sm text-text-secondary">Total Employees</p>
              <p className="text-2xl font-semibold text-text-primary">{payrollRun.totalEmployees}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <p className="text-sm text-text-secondary">Gross Salary</p>
              <p className="text-2xl font-semibold text-text-primary">{formatCurrency(payrollRun.totalGross)}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <p className="text-sm text-text-secondary">Total Deductions</p>
              <p className="text-2xl font-semibold text-text-primary">{formatCurrency(payrollRun.totalDeductions)}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-4">
              <p className="text-sm text-text-secondary">Net Salary</p>
              <p className="text-2xl font-semibold text-primary">{formatCurrency(payrollRun.totalNet)}</p>
            </CardContent>
          </Card>
        </div>

        <Card className="animate-slideUp stagger-2">
          <CardHeader>
            <CardTitle>Employee Details</CardTitle>
          </CardHeader>
          <CardContent>
            {payrollRun.status === 'draft' ? (
              <div className="text-center py-8">
                <p className="text-text-secondary mb-4">
                  Process the payroll to see employee salary details
                </p>
                <Button onClick={() => handleStatusUpdate('processing')} loading={processing}>
                  Process Payroll
                </Button>
              </div>
            ) : items.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-text-secondary">No employee data found</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 px-4 text-xs font-semibold text-text-secondary uppercase">Employee</th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-text-secondary uppercase">Base Salary</th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-text-secondary uppercase">Gross</th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-text-secondary uppercase">Tax</th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-text-secondary uppercase">PF</th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-text-secondary uppercase">Insurance</th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-text-secondary uppercase">Deductions</th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-text-secondary uppercase">Net</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item) => (
                      <tr key={item.id} className="border-b border-border hover:bg-surface-alt/50">
                        <td className="py-3 px-4">
                          <div>
                            <p className="text-sm font-medium text-text-primary">
                              {item.firstName} {item.lastName}
                            </p>
                            <p className="text-xs text-text-muted">{item.empEmployeeId}</p>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-sm text-text-secondary">
                          {formatCurrency(item.baseSalary)}
                        </td>
                        <td className="py-3 px-4 text-sm font-medium text-text-primary">
                          {formatCurrency(item.grossSalary)}
                        </td>
                        <td className="py-3 px-4 text-sm text-text-secondary">
                          {formatCurrency(item.taxDeduction)}
                        </td>
                        <td className="py-3 px-4 text-sm text-text-secondary">
                          {formatCurrency(item.providentFund)}
                        </td>
                        <td className="py-3 px-4 text-sm text-text-secondary">
                          {formatCurrency(item.insurance)}
                        </td>
                        <td className="py-3 px-4 text-sm text-text-secondary">
                          {formatCurrency(item.totalDeductions)}
                        </td>
                        <td className="py-3 px-4 text-sm font-semibold text-primary">
                          {formatCurrency(item.netSalary)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
