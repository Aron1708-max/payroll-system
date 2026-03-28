'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { DashboardLayout } from '@/components/layout';
import { Card, CardHeader, CardTitle, CardContent, Button, Badge, Modal, ModalFooter, Input, Select } from '@/components/ui';
import { formatCurrency, formatDate } from '@/lib/auth';

interface PayrollRun {
  id: string;
  payrollMonth: Date;
  totalEmployees: number;
  totalGross: string;
  totalDeductions: string;
  totalNet: string;
  status: string;
  createdAt: Date;
}

export default function PayrollPage() {
  const router = useRouter();
  const [payrollRuns, setPayrollRuns] = useState<PayrollRun[]>([]);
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
  const [showModal, setShowModal] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchPayrollRuns();
  }, []);

  const fetchPayrollRuns = async () => {
    try {
      const res = await fetch('/api/payroll');
      if (res.ok) {
        const data = await res.json();
        setPayrollRuns(data.payrollRuns);
      }
    } catch (error) {
      console.error('Failed to fetch payroll:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePayroll = async () => {
    if (!selectedMonth) return;
    setProcessing(true);

    try {
      const res = await fetch('/api/payroll', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ payrollMonth: selectedMonth }),
      });

      if (res.ok) {
        setShowModal(false);
        setSelectedMonth('');
        fetchPayrollRuns();
      }
    } catch (error) {
      console.error('Failed to create payroll:', error);
    } finally {
      setProcessing(false);
    }
  };

  const statusColors: Record<string, 'success' | 'warning' | 'info'> = {
    draft: 'warning',
    processing: 'info',
    completed: 'success',
  };

  const currentMonth = new Date().toISOString().slice(0, 7);

  return (
    <DashboardLayout companyName="Acme Corp" userName="John Doe">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 animate-slideUp">
          <div>
            <h1 className="font-display text-3xl font-semibold text-text-primary">Payroll</h1>
            <p className="text-text-secondary mt-1">Run and manage monthly payroll</p>
          </div>
          <Button onClick={() => setShowModal(true)}>
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New Payroll Run
          </Button>
        </div>

        <Card className="animate-slideUp stagger-1">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
            </div>
          ) : payrollRuns.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-surface-alt flex items-center justify-center">
                <svg className="w-8 h-8 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
              </div>
              <p className="text-text-secondary">No payroll runs yet</p>
              <Button variant="outline" className="mt-4" onClick={() => setShowModal(true)}>
                Create your first payroll run
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 text-xs font-semibold text-text-secondary uppercase">Month</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-text-secondary uppercase">Employees</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-text-secondary uppercase">Gross</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-text-secondary uppercase">Deductions</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-text-secondary uppercase">Net</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-text-secondary uppercase">Status</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-text-secondary uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {payrollRuns.map((run, index) => (
                    <tr
                      key={run.id}
                      className="border-b border-border hover:bg-surface-alt/50 transition-colors"
                    >
                      <td className="py-3 px-4">
                        <span className="text-sm font-medium text-text-primary">
                          {new Date(run.payrollMonth).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm text-text-secondary">{run.totalEmployees}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm font-medium text-text-primary">{formatCurrency(run.totalGross)}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm text-text-secondary">{formatCurrency(run.totalDeductions)}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm font-semibold text-primary">{formatCurrency(run.totalNet)}</span>
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant={statusColors[run.status]}>{run.status}</Badge>
                      </td>
                      <td className="py-3 px-4">
                        <Link href={`/payroll/${run.id}`}>
                          <Button variant="ghost" size="sm">View</Button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="New Payroll Run" description="Select the month for payroll processing">
        <div className="space-y-4">
          <Input
            id="payrollMonth"
            type="month"
            label="Payroll Month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            max={currentMonth}
          />
          <p className="text-sm text-text-muted">
            This will create a new payroll run for the selected month. You can add employee details before processing.
          </p>
        </div>
        <ModalFooter>
          <Button variant="outline" onClick={() => setShowModal(false)}>Cancel</Button>
          <Button onClick={handleCreatePayroll} loading={processing}>Create Payroll</Button>
        </ModalFooter>
      </Modal>
    </DashboardLayout>
  );
}
