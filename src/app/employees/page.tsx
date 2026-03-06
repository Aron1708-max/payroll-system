'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { DashboardLayout } from '@/components/layout';
import { Card, Button, Badge, Avatar, Input, Select } from '@/components/ui';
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
  joinDate: Date;
  salaryType: string;
  baseSalary: string;
  status: string;
}

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [pagination, setPagination] = useState({ page: 1, total: 0, pages: 0 });

  useEffect(() => {
    fetchEmployees();
  }, [pagination.page, department]);

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: '10',
      });
      if (department) params.set('department', department);

      const res = await fetch(`/api/employees?${params}`);
      if (res.ok) {
        const data = await res.json();
        setEmployees(data.employees);
        setPagination(prev => ({ ...prev, ...data.pagination }));
      }
    } catch (error) {
      console.error('Failed to fetch employees:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredEmployees = employees.filter(emp => {
    const fullName = `${emp.firstName} ${emp.lastName}`.toLowerCase();
    return fullName.includes(search.toLowerCase()) || 
           emp.employeeId.toLowerCase().includes(search.toLowerCase()) ||
           (emp.email?.toLowerCase().includes(search.toLowerCase()) ?? false);
  });

  const statusColors: Record<string, 'success' | 'warning' | 'error'> = {
    active: 'success',
    inactive: 'warning',
    terminated: 'error',
  };

  return (
    <DashboardLayout companyName="Acme Corp" userName="John Doe">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 animate-slideUp">
          <div>
            <h1 className="font-display text-3xl font-semibold text-text-primary">Employees</h1>
            <p className="text-text-secondary mt-1">Manage your team members</p>
          </div>
          <Link href="/employees/new">
            <Button>
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add Employee
            </Button>
          </Link>
        </div>

        <Card className="animate-slideUp stagger-1">
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1">
              <Input
                placeholder="Search employees..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Select
              options={[
                { value: '', label: 'All Departments' },
                { value: 'Engineering', label: 'Engineering' },
                { value: 'Marketing', label: 'Marketing' },
                { value: 'Sales', label: 'Sales' },
                { value: 'HR', label: 'HR' },
                { value: 'Finance', label: 'Finance' },
              ]}
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
            />
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
            </div>
          ) : filteredEmployees.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-surface-alt flex items-center justify-center">
                <svg className="w-8 h-8 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <p className="text-text-secondary">No employees found</p>
              <Link href="/employees/new" className="text-primary hover:text-primary-light text-sm mt-2 inline-block">
                Add your first employee
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 text-xs font-semibold text-text-secondary uppercase">Employee</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-text-secondary uppercase">ID</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-text-secondary uppercase">Department</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-text-secondary uppercase">Salary</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-text-secondary uppercase">Status</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-text-secondary uppercase">Join Date</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEmployees.map((emp, index) => (
                    <tr
                      key={emp.id}
                      className="border-b border-border hover:bg-surface-alt/50 transition-colors animate-fadeIn"
                      style={{ animationDelay: `${index * 30}ms` }}
                    >
                      <td className="py-3 px-4">
                        <Link href={`/employees/${emp.id}`} className="flex items-center gap-3">
                          <Avatar name={`${emp.firstName} ${emp.lastName}`} size="sm" />
                          <div>
                            <p className="text-sm font-medium text-text-primary">
                              {emp.firstName} {emp.lastName}
                            </p>
                            <p className="text-xs text-text-muted">{emp.designation || 'No designation'}</p>
                          </div>
                        </Link>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm font-mono text-text-secondary">{emp.employeeId}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm text-text-secondary">{emp.department || '-'}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm font-medium text-text-primary">
                          {formatCurrency(emp.baseSalary)}
                          <span className="text-text-muted font-normal text-xs ml-1">
                            /{emp.salaryType}
                          </span>
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant={statusColors[emp.status] || 'default'}>
                          {emp.status}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-sm text-text-secondary">
                          {formatDate(emp.joinDate)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {pagination.pages > 1 && (
            <div className="flex items-center justify-between mt-6 pt-4 border-t border-border">
              <p className="text-sm text-text-secondary">
                Showing {(pagination.page - 1) * 10 + 1} to {Math.min(pagination.page * 10, pagination.total)} of {pagination.total}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.page === 1}
                  onClick={() => setPagination(p => ({ ...p, page: p.page - 1 }))}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={pagination.page >= pagination.pages}
                  onClick={() => setPagination(p => ({ ...p, page: p.page + 1 }))}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </Card>
      </div>
    </DashboardLayout>
  );
}
