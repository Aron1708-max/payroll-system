export type User = {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'manager' | 'employee';
  emailVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export type Company = {
  id: string;
  name: string;
  address: string | null;
  phone: string | null;
  email: string | null;
  taxId: string | null;
  createdAt: Date;
};

export type CompanyUser = {
  id: string;
  userId: string;
  companyId: string;
  role: 'owner' | 'admin' | 'manager';
  createdAt: Date;
};

export type Employee = {
  id: string;
  companyId: string;
  employeeId: string;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
  designation: string | null;
  department: string | null;
  joinDate: Date;
  salaryType: 'monthly' | 'hourly';
  baseSalary: string;
  bankName: string | null;
  bankAccount: string | null;
  aadharCard: string | null;
  panCard: string | null;
  status: 'active' | 'inactive' | 'terminated';
  createdAt: Date;
  updatedAt: Date;
};

export type Attendance = {
  id: string;
  employeeId: string;
  date: Date;
  checkIn: string | null;
  checkOut: string | null;
  hoursWorked: string | null;
  status: 'present' | 'absent' | 'late' | 'half_day';
  overtimeHours: string;
  createdAt: Date;
};

export type Leave = {
  id: string;
  employeeId: string;
  leaveType: 'sick' | 'casual' | 'annual' | 'unpaid';
  startDate: Date;
  endDate: Date;
  days: string;
  reason: string | null;
  status: 'pending' | 'approved' | 'rejected';
  approvedBy: string | null;
  approvedAt: Date | null;
  createdAt: Date;
};

export type PayrollRun = {
  id: string;
  companyId: string;
  payrollMonth: Date;
  totalEmployees: number;
  totalGross: string;
  totalDeductions: string;
  totalNet: string;
  status: 'draft' | 'processing' | 'completed';
  processedBy: string | null;
  processedAt: Date | null;
  createdAt: Date;
};

export type PayrollItem = {
  id: string;
  payrollRunId: string;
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
  createdAt: Date;
};

export type Expense = {
  id: string;
  companyId: string;
  category: 'salary' | 'rent' | 'utilities' | 'supplies' | 'travel' | 'marketing' | 'software' | 'other';
  description: string | null;
  amount: string;
  expenseDate: Date;
  vendor: string | null;
  attachmentUrl: string | null;
  createdBy: string;
  createdAt: Date;
};

export type Session = {
  id: string;
  userId: string;
  token: string;
  expiresAt: Date;
  createdAt: Date;
};
