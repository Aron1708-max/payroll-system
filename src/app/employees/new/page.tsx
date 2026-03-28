'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout';
import { Card, CardHeader, CardTitle, CardContent, Button, Input, Select } from '@/components/ui';
import { generateUUID } from '@/lib/utils';

export default function NewEmployeePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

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
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    employeeId: '',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    designation: '',
    department: '',
    joinDate: '',
    salaryType: 'monthly',
    baseSalary: '',
    bankName: '',
    bankAccount: '',
    aadharCard: '',
    panCard: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/employees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to create employee');
      }

      router.push('/employees');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create employee');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout companyName="Acme Corp" userName="John Doe">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="animate-slideUp">
          <Link href="/employees" className="text-primary hover:text-primary-light text-sm inline-flex items-center gap-1 mb-4">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Employees
          </Link>
          <h1 className="font-display text-3xl font-semibold text-text-primary">Add Employee</h1>
          <p className="text-text-secondary mt-1">Enter the employee details below</p>
        </div>

        <Card className="animate-slideUp stagger-1">
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="p-3 bg-error/10 border border-error/20 rounded-lg text-error text-sm">
                  {error}
                </div>
              )}

              <div className="grid md:grid-cols-2 gap-4">
                <Input
                  id="employeeId"
                  name="employeeId"
                  label="Employee ID"
                  placeholder="Enter or generate UUID"
                  value={formData.employeeId}
                  onChange={handleChange}
                  required
                  action={
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setFormData(prev => ({ ...prev, employeeId: generateUUID() }))}
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                    </Button>
                  }
                />
                <Input
                  id="email"
                  name="email"
                  type="email"
                  label="Email"
                  placeholder="employee@company.com"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <Input
                  id="firstName"
                  name="firstName"
                  label="First Name"
                  placeholder="John"
                  value={formData.firstName}
                  onChange={handleChange}
                  required
                />
                <Input
                  id="lastName"
                  name="lastName"
                  label="Last Name"
                  placeholder="Doe"
                  value={formData.lastName}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <Input
                  id="phone"
                  name="phone"
                  label="Phone"
                  placeholder="+91 9876543210"
                  value={formData.phone}
                  onChange={handleChange}
                />
                <Input
                  id="joinDate"
                  name="joinDate"
                  type="date"
                  label="Join Date"
                  value={formData.joinDate}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <Input
                  id="designation"
                  name="designation"
                  label="Designation"
                  placeholder="Software Engineer"
                  value={formData.designation}
                  onChange={handleChange}
                />
                <Select
                  id="department"
                  name="department"
                  label="Department"
                  options={[
                    { value: 'Engineering', label: 'Engineering' },
                    { value: 'Marketing', label: 'Marketing' },
                    { value: 'Sales', label: 'Sales' },
                    { value: 'HR', label: 'HR' },
                    { value: 'Finance', label: 'Finance' },
                    { value: 'Operations', label: 'Operations' },
                  ]}
                  value={formData.department}
                  onChange={handleChange}
                />
              </div>

              <div className="border-t border-border pt-6">
                <h3 className="font-display text-lg font-semibold text-text-primary mb-4">Salary Information</h3>
                
                <div className="grid md:grid-cols-2 gap-4">
                  <Select
                    id="salaryType"
                    name="salaryType"
                    label="Salary Type"
                    options={[
                      { value: 'monthly', label: 'Monthly' },
                      { value: 'hourly', label: 'Hourly' },
                    ]}
                    value={formData.salaryType}
                    onChange={handleChange}
                  />
                  <Input
                    id="baseSalary"
                    name="baseSalary"
                    type="number"
                    label="Base Salary"
                    placeholder="50000"
                    value={formData.baseSalary}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="border-t border-border pt-6">
                <h3 className="font-display text-lg font-semibold text-text-primary mb-4">Bank Details</h3>
                
                <div className="grid md:grid-cols-2 gap-4">
                  <Input
                    id="bankName"
                    name="bankName"
                    label="Bank Name"
                    placeholder="State Bank of India"
                    value={formData.bankName}
                    onChange={handleChange}
                  />
                  <Input
                    id="bankAccount"
                    name="bankAccount"
                    label="Account Number"
                    placeholder="1234567890"
                    value={formData.bankAccount}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="border-t border-border pt-6">
                <h3 className="font-display text-lg font-semibold text-text-primary mb-4">ID Details</h3>
                
                <div className="grid md:grid-cols-2 gap-4">
                  <Input
                    id="aadharCard"
                    name="aadharCard"
                    label="Aadhar Card Number"
                    placeholder="1234 5678 9012"
                    value={formData.aadharCard}
                    onChange={handleChange}
                  />
                  <Input
                    id="panCard"
                    name="panCard"
                    label="PAN Card Number"
                    placeholder="ABCDE1234F"
                    value={formData.panCard}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Link href="/employees">
                  <Button type="button" variant="outline">Cancel</Button>
                </Link>
                <Button type="submit" loading={loading}>
                  Add Employee
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
