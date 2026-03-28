'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout';
import { Card, CardHeader, CardTitle, CardContent, Button, Badge, Modal, ModalFooter, Input, Select } from '@/components/ui';
import { formatCurrency, formatDate } from '@/lib/auth';

interface Expense {
  id: string;
  category: string;
  description: string | null;
  amount: string;
  expenseDate: Date;
  vendor: string | null;
}

export default function ExpensesPage() {
  const router = useRouter();
  const [expenses, setExpenses] = useState<Expense[]>([]);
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
  const [formData, setFormData] = useState({
    category: 'other',
    description: '',
    amount: '',
    expenseDate: '',
    vendor: '',
  });

  useEffect(() => {
    fetchExpenses();
  }, []);

  const fetchExpenses = async () => {
    try {
      const res = await fetch('/api/expenses');
      if (res.ok) {
        const data = await res.json();
        setExpenses(data.expenses);
      }
    } catch (error) {
      console.error('Failed to fetch expenses:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    try {
      const res = await fetch('/api/expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setShowModal(false);
        setFormData({ category: 'other', description: '', amount: '', expenseDate: '', vendor: '' });
        fetchExpenses();
      }
    } catch (error) {
      console.error('Failed to add expense:', error);
    }
  };

  const totalExpenses = expenses.reduce((sum, e) => sum + parseFloat(e.amount || '0'), 0);

  const now = new Date();
  const thisMonthExpenses = expenses.filter((e) => {
    const d = new Date(e.expenseDate);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });

  const thisMonthTotal = thisMonthExpenses.reduce(
    (sum, e) => sum + parseFloat(e.amount || '0'),
    0
  );

  const categoriesUsed = new Set(expenses.map((e) => e.category)).size;

  const categoryColors: Record<string, string> = {
    salary: 'bg-primary/10 text-primary',
    rent: 'bg-secondary/10 text-secondary',
    utilities: 'bg-success/10 text-success',
    supplies: 'bg-warning/10 text-warning',
    travel: 'bg-error/10 text-error',
    marketing: 'bg-accent/10 text-accent',
    software: 'bg-primary-light/10 text-primary-light',
    other: 'bg-surface-alt text-text-secondary',
  };

  return (
    <DashboardLayout companyName="Acme Corp" userName="John Doe">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 animate-slideUp">
          <div>
            <h1 className="font-display text-3xl font-semibold text-text-primary">Expenses</h1>
            <p className="text-text-secondary mt-1">Track and manage company expenses</p>
          </div>
          <Button onClick={() => setShowModal(true)}>
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Expense
          </Button>
        </div>

        <div className="grid md:grid-cols-3 gap-4 animate-slideUp stagger-1">
          <Card>
            <div className="text-center">
              <p className="text-sm text-text-secondary">Total Expenses</p>
              <p className="font-display text-2xl font-semibold text-text-primary mt-1">{formatCurrency(totalExpenses)}</p>
            </div>
          </Card>
          <Card>
            <div className="text-center">
              <p className="text-sm text-text-secondary">This Month</p>
              <p className="font-display text-2xl font-semibold text-primary mt-1">
                {formatCurrency(thisMonthTotal)}
              </p>
            </div>
          </Card>
          <Card>
            <div className="text-center">
              <p className="text-sm text-text-secondary">Categories</p>
              <p className="font-display text-2xl font-semibold text-secondary mt-1">
                {categoriesUsed}
              </p>
            </div>
          </Card>
        </div>

        <Card className="animate-slideUp stagger-2">
          <CardHeader>
            <CardTitle>Recent Expenses</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
              </div>
            ) : expenses.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-text-secondary">No expenses recorded</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 px-4 text-xs font-semibold text-text-secondary uppercase">Date</th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-text-secondary uppercase">Category</th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-text-secondary uppercase">Description</th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-text-secondary uppercase">Vendor</th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-text-secondary uppercase">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {expenses.map((expense) => (
                      <tr key={expense.id} className="border-b border-border hover:bg-surface-alt/50">
                        <td className="py-3 px-4 text-sm text-text-primary">{formatDate(expense.expenseDate)}</td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-1 rounded text-xs font-medium ${categoryColors[expense.category]}`}>
                            {expense.category}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-sm text-text-secondary">{expense.description || '-'}</td>
                        <td className="py-3 px-4 text-sm text-text-secondary">{expense.vendor || '-'}</td>
                        <td className="py-3 px-4 text-sm font-medium text-text-primary">{formatCurrency(expense.amount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add Expense">
        <div className="space-y-4">
          <Select
            id="category"
            label="Category"
            options={[
              { value: 'salary', label: 'Salary' },
              { value: 'rent', label: 'Rent' },
              { value: 'utilities', label: 'Utilities' },
              { value: 'supplies', label: 'Supplies' },
              { value: 'travel', label: 'Travel' },
              { value: 'marketing', label: 'Marketing' },
              { value: 'software', label: 'Software' },
              { value: 'other', label: 'Other' },
            ]}
            value={formData.category}
            onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
          />
          <Input
            id="description"
            label="Description"
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              id="amount"
              type="number"
              label="Amount"
              value={formData.amount}
              onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
            />
            <Input
              id="expenseDate"
              type="date"
              label="Date"
              value={formData.expenseDate}
              onChange={(e) => setFormData(prev => ({ ...prev, expenseDate: e.target.value }))}
            />
          </div>
          <Input
            id="vendor"
            label="Vendor"
            value={formData.vendor}
            onChange={(e) => setFormData(prev => ({ ...prev, vendor: e.target.value }))}
          />
        </div>
        <ModalFooter>
          <Button variant="outline" onClick={() => setShowModal(false)}>Cancel</Button>
          <Button onClick={handleSubmit}>Add Expense</Button>
        </ModalFooter>
      </Modal>
    </DashboardLayout>
  );
}
