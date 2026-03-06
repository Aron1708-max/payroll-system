'use client';

import { DashboardLayout } from '@/components/layout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui';
import { formatCurrency } from '@/lib/auth';

export default function ReportsPage() {
  const payrollData = [
    { month: 'Mar 2026', payroll: 450000, expenses: 80000 },
    { month: 'Feb 2026', payroll: 445000, expenses: 75000 },
    { month: 'Jan 2026', payroll: 430000, expenses: 82000 },
    { month: 'Dec 2025', payroll: 420000, expenses: 90000 },
    { month: 'Nov 2025', payroll: 415000, expenses: 70000 },
    { month: 'Oct 2025', payroll: 400000, expenses: 68000 },
  ];

  const totalPayroll = payrollData.reduce((sum, d) => sum + d.payroll, 0);
  const totalExpenses = payrollData.reduce((sum, d) => sum + d.expenses, 0);

  return (
    <DashboardLayout companyName="Acme Corp" userName="John Doe">
      <div className="space-y-6">
        <div className="animate-slideUp">
          <h1 className="font-display text-3xl font-semibold text-text-primary">Financial Reports</h1>
          <p className="text-text-secondary mt-1">Overview of payroll and expenses</p>
        </div>

        <div className="grid md:grid-cols-3 gap-4 animate-slideUp stagger-1">
          <Card>
            <div className="text-center">
              <p className="text-sm text-text-secondary">Total Payroll (6 months)</p>
              <p className="font-display text-2xl font-semibold text-primary mt-1">{formatCurrency(totalPayroll)}</p>
            </div>
          </Card>
          <Card>
            <div className="text-center">
              <p className="text-sm text-text-secondary">Total Expenses (6 months)</p>
              <p className="font-display text-2xl font-semibold text-secondary mt-1">{formatCurrency(totalExpenses)}</p>
            </div>
          </Card>
          <Card>
            <div className="text-center">
              <p className="text-sm text-text-secondary">Average Per Month</p>
              <p className="font-display text-2xl font-semibold text-text-primary mt-1">{formatCurrency(totalPayroll / 6)}</p>
            </div>
          </Card>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 animate-slideUp stagger-2">
          <Card>
            <CardHeader>
              <CardTitle>Monthly Payroll Trend</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {payrollData.map((data, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <span className="text-sm text-text-secondary">{data.month}</span>
                    <div className="flex items-center gap-4">
                      <div className="w-48 h-2 bg-surface-alt rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full"
                          style={{ width: `${(data.payroll / 500000) * 100}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium text-text-primary w-24 text-right">
                        {formatCurrency(data.payroll)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Monthly Expenses Trend</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {payrollData.map((data, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <span className="text-sm text-text-secondary">{data.month}</span>
                    <div className="flex items-center gap-4">
                      <div className="w-48 h-2 bg-surface-alt rounded-full overflow-hidden">
                        <div
                          className="h-full bg-secondary rounded-full"
                          style={{ width: `${(data.expenses / 100000) * 100}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium text-text-primary w-24 text-right">
                        {formatCurrency(data.expenses)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="animate-slideUp stagger-3">
          <CardHeader>
            <CardTitle>Department Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { department: 'Engineering', count: 12, salary: 180000 },
                { department: 'Marketing', count: 5, salary: 75000 },
                { department: 'Sales', count: 8, salary: 96000 },
                { department: 'HR & Admin', count: 3, salary: 45000 },
              ].map((dept) => (
                <div key={dept.department} className="p-4 border border-border rounded-lg">
                  <p className="font-medium text-text-primary">{dept.department}</p>
                  <p className="text-sm text-text-muted">{dept.count} employees</p>
                  <p className="text-lg font-semibold text-primary mt-2">{formatCurrency(dept.salary)}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
