'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardLayout } from '@/components/layout';
import { Card, CardHeader, CardTitle, CardContent, Button, Badge, Modal, ModalFooter, Input, Select } from '@/components/ui';

interface AttendanceRecord {
  id: string;
  employeeId: string;
  date: Date;
  checkIn: string | null;
  checkOut: string | null;
  hoursWorked: string | null;
  status: string;
  overtimeHours: string;
  employee?: {
    firstName: string;
    lastName: string;
  };
}

export default function AttendancePage() {
  const router = useRouter();
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [employees, setEmployees] = useState<{ id: string; firstName: string; lastName: string }[]>([]);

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
    employeeId: '',
    date: '',
    checkIn: '',
    checkOut: '',
    status: 'present',
    overtimeHours: '0',
  });

  useEffect(() => {
    fetchAttendance();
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

  const fetchAttendance = async () => {
    try {
      const res = await fetch('/api/attendance');
      if (res.ok) {
        const data = await res.json();
        setRecords(data.records);
      }
    } catch (error) {
      console.error('Failed to fetch attendance:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    try {
      const res = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setShowModal(false);
        setFormData({ employeeId: '', date: '', checkIn: '', checkOut: '', status: 'present', overtimeHours: '0' });
        fetchAttendance();
      }
    } catch (error) {
      console.error('Failed to record attendance:', error);
    }
  };

  const statusColors: Record<string, 'success' | 'error' | 'warning' | 'info'> = {
    present: 'success',
    absent: 'error',
    late: 'warning',
    half_day: 'info',
  };

  const today = new Date();
  const todayRecords = records.filter((record) => {
    const date = new Date(record.date);
    return date.toDateString() === today.toDateString();
  });

  const presentToday = todayRecords.filter((r) => r.status === 'present').length;
  const absentToday = todayRecords.filter((r) => r.status === 'absent').length;
  const lateToday = todayRecords.filter((r) => r.status === 'late').length;
  const totalOvertime = records.reduce((sum, r) => {
    const value = typeof r.overtimeHours === 'string' ? parseFloat(r.overtimeHours || '0') : 0;
    return sum + (isNaN(value) ? 0 : value);
  }, 0);

  return (
    <DashboardLayout companyName="Acme Corp" userName="John Doe">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 animate-slideUp">
          <div>
            <h1 className="font-display text-3xl font-semibold text-text-primary">Attendance</h1>
            <p className="text-text-secondary mt-1">Track daily attendance and overtime</p>
          </div>
          <Button onClick={() => setShowModal(true)}>
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Record Attendance
          </Button>
        </div>

        <div className="grid md:grid-cols-4 gap-4 animate-slideUp stagger-1">
          <Card>
            <div className="text-center">
              <p className="text-sm text-text-secondary">Present Today</p>
              <p className="font-display text-2xl font-semibold text-success mt-1">
                {presentToday}
              </p>
            </div>
          </Card>
          <Card>
            <div className="text-center">
              <p className="text-sm text-text-secondary">Absent Today</p>
              <p className="font-display text-2xl font-semibold text-error mt-1">
                {absentToday}
              </p>
            </div>
          </Card>
          <Card>
            <div className="text-center">
              <p className="text-sm text-text-secondary">Late Arrivals</p>
              <p className="font-display text-2xl font-semibold text-warning mt-1">
                {lateToday}
              </p>
            </div>
          </Card>
          <Card>
            <div className="text-center">
              <p className="text-sm text-text-secondary">Overtime Hours</p>
              <p className="font-display text-2xl font-semibold text-primary mt-1">
                {totalOvertime}
              </p>
            </div>
          </Card>
        </div>

        <Card className="animate-slideUp stagger-2">
          <CardHeader>
            <CardTitle>Recent Attendance</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
              </div>
            ) : records.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-text-secondary">No attendance records yet</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 px-4 text-xs font-semibold text-text-secondary uppercase">Date</th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-text-secondary uppercase">Employee</th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-text-secondary uppercase">Check In</th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-text-secondary uppercase">Check Out</th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-text-secondary uppercase">Hours</th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-text-secondary uppercase">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {records.map((record) => (
                      <tr key={record.id} className="border-b border-border hover:bg-surface-alt/50">
                        <td className="py-3 px-4 text-sm text-text-primary">
                          {new Date(record.date).toLocaleDateString('en-IN')}
                        </td>
                        <td className="py-3 px-4 text-sm text-text-primary">
                          {record.employee?.firstName} {record.employee?.lastName}
                        </td>
                        <td className="py-3 px-4 text-sm text-text-secondary">{record.checkIn || '-'}</td>
                        <td className="py-3 px-4 text-sm text-text-secondary">{record.checkOut || '-'}</td>
                        <td className="py-3 px-4 text-sm text-text-primary">{record.hoursWorked || '-'}</td>
                        <td className="py-3 px-4">
                          <Badge variant={statusColors[record.status]}>{record.status}</Badge>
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

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Record Attendance">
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
          <Input
            id="date"
            type="date"
            label="Date"
            value={formData.date}
            onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              id="checkIn"
              type="time"
              label="Check In"
              value={formData.checkIn}
              onChange={(e) => setFormData(prev => ({ ...prev, checkIn: e.target.value }))}
            />
            <Input
              id="checkOut"
              type="time"
              label="Check Out"
              value={formData.checkOut}
              onChange={(e) => setFormData(prev => ({ ...prev, checkOut: e.target.value }))}
            />
          </div>
          <Select
            id="status"
            label="Status"
            options={[
              { value: 'present', label: 'Present' },
              { value: 'absent', label: 'Absent' },
              { value: 'late', label: 'Late' },
              { value: 'half_day', label: 'Half Day' },
            ]}
            value={formData.status}
            onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value }))}
          />
          <Input
            id="overtimeHours"
            type="number"
            label="Overtime Hours"
            value={formData.overtimeHours}
            onChange={(e) => setFormData(prev => ({ ...prev, overtimeHours: e.target.value }))}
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
