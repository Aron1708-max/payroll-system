'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui';
import { formatCurrency } from '@/lib/auth';

interface PayrollData {
  month: string;
  payroll: number;
  expenses: number;
}

interface DepartmentData {
  department: string;
  count: number;
  salary: number;
}

export default function ReportsPage() {
  const router = useRouter();
  const [payrollData, setPayrollData] = useState<PayrollData[]>([]);
  const [departmentData, setDepartmentData] = useState<DepartmentData[]>([]);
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
    async function fetchReports() {
      try {
        const res = await fetch('/api/reports');
        if (res.ok) {
          const data = await res.json();
          setPayrollData(data.payrollData || []);
          setDepartmentData(data.departmentData || []);
        }
      } catch (error) {
        console.error('Failed to fetch reports:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchReports();
  }, []);

  const totalPayroll = payrollData.reduce((sum, d) => sum + d.payroll, 0);
  const totalExpenses = payrollData.reduce((sum, d) => sum + d.expenses, 0);
  const monthsCount = payrollData.filter(d => d.payroll > 0).length || 6;

  const maxPayroll = Math.max(...payrollData.map(d => d.payroll), 1);
  const maxExpense = Math.max(...payrollData.map(d => d.expenses), 1);

  return (
    <DashboardLayout companyName="Acme Corp" userName="John Doe">
      <div className="space-y-6">
        <div className="animate-slideUp">
          <h1 className="font-display text-3xl font-semibold text-text-primary">Financial Reports</h1>
          <p className="text-text-secondary mt-1">Overview of payroll and expenses</p>
        </div>

        {loading ? (
          <div className="grid md:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <Card key={i}>
                <div className="h-20 animate-pulse bg-surface-alt rounded" />
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-4 animate-slideUp stagger-1">
            <Card>
              <div className="text-center">
                <p className="text-sm text-text-secondary">Total Payroll ({monthsCount} months)</p>
                <p className="font-display text-2xl font-semibold text-primary mt-1">{formatCurrency(totalPayroll)}</p>
              </div>
            </Card>
            <Card>
              <div className="text-center">
                <p className="text-sm text-text-secondary">Total Expenses ({monthsCount} months)</p>
                <p className="font-display text-2xl font-semibold text-secondary mt-1">{formatCurrency(totalExpenses)}</p>
              </div>
            </Card>
            <Card>
              <div className="text-center">
                <p className="text-sm text-text-secondary">Average Per Month</p>
                <p className="font-display text-2xl font-semibold text-text-primary mt-1">{formatCurrency(totalPayroll / monthsCount)}</p>
              </div>
            </Card>
          </div>
        )}

        <div className="grid lg:grid-cols-2 gap-6 animate-slideUp stagger-2">
          <Card>
            <CardHeader>
              <CardTitle>Monthly Payroll Trend</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3, 4, 5, 6].map((i) => (
                    <div key={i} className="h-8 animate-pulse bg-surface-alt rounded" />
                  ))}
                </div>
              ) : payrollData.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-text-muted">No payroll data available</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {payrollData.map((data, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-sm text-text-secondary">{data.month}</span>
                      <div className="flex items-center gap-4">
                        <div className="w-48 h-2 bg-surface-alt rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary rounded-full"
                            style={{ width: `${(data.payroll / maxPayroll) * 100}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium text-text-primary w-24 text-right">
                          {formatCurrency(data.payroll)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Monthly Expenses Trend</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3, 4, 5, 6].map((i) => (
                    <div key={i} className="h-8 animate-pulse bg-surface-alt rounded" />
                  ))}
                </div>
              ) : payrollData.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-text-muted">No expense data available</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {payrollData.map((data, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-sm text-text-secondary">{data.month}</span>
                      <div className="flex items-center gap-4">
                        <div className="w-48 h-2 bg-surface-alt rounded-full overflow-hidden">
                          <div
                            className="h-full bg-secondary rounded-full"
                            style={{ width: `${(data.expenses / maxExpense) * 100}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium text-text-primary w-24 text-right">
                          {formatCurrency(data.expenses)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="animate-slideUp stagger-3">
          <CardHeader>
            <CardTitle>Department Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-24 animate-pulse bg-surface-alt rounded-lg" />
                ))}
              </div>
            ) : departmentData.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-text-muted">No department data available</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                {departmentData.map((dept) => (
                  <div key={dept.department} className="p-4 border border-border rounded-lg">
                    <p className="font-medium text-text-primary">{dept.department}</p>
                    <p className="text-sm text-text-muted">{dept.count} employees</p>
                    <p className="text-lg font-semibold text-primary mt-2">{formatCurrency(dept.salary)}</p>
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
