import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const companySchema = z.object({
  name: z.string().min(2, 'Company name must be at least 2 characters'),
  address: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  taxId: z.string().optional(),
});

export const employeeSchema = z.object({
  employeeId: z.string().min(1, 'Employee ID is required'),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  phone: z.string().optional(),
  designation: z.string().optional(),
  department: z.string().optional(),
  joinDate: z.string().min(1, 'Join date is required'),
  salaryType: z.enum(['monthly', 'hourly']),
  baseSalary: z.string().min(1, 'Base salary is required'),
  bankName: z.string().optional(),
  bankAccount: z.string().optional(),
  aadharCard: z.string().optional(),
  panCard: z.string().optional(),
});

export const attendanceSchema = z.object({
  employeeId: z.string().uuid('Invalid employee ID'),
  date: z.string().min(1, 'Date is required'),
  checkIn: z.string().optional(),
  checkOut: z.string().optional(),
  status: z.enum(['present', 'absent', 'late', 'half_day']),
  overtimeHours: z.string().optional(),
});

export const leaveSchema = z.object({
  employeeId: z.string().uuid('Invalid employee ID'),
  leaveType: z.enum(['sick', 'casual', 'annual', 'unpaid']),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().min(1, 'End date is required'),
  reason: z.string().optional(),
});

export const leaveApprovalSchema = z.object({
  status: z.enum(['approved', 'rejected']),
});

export const expenseSchema = z.object({
  category: z.enum(['salary', 'rent', 'utilities', 'supplies', 'travel', 'marketing', 'software', 'other']),
  description: z.string().optional(),
  amount: z.string().min(1, 'Amount is required'),
  expenseDate: z.string().min(1, 'Date is required'),
  vendor: z.string().optional(),
});

export const payrollItemSchema = z.object({
  employeeId: z.string().uuid('Invalid employee ID'),
  overtimePay: z.string().optional(),
  bonuses: z.string().optional(),
  allowances: z.string().optional(),
  taxDeduction: z.string().optional(),
  providentFund: z.string().optional(),
  insurance: z.string().optional(),
  otherDeductions: z.string().optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters'),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type CompanyInput = z.infer<typeof companySchema>;
export type EmployeeInput = z.infer<typeof employeeSchema>;
export type AttendanceInput = z.infer<typeof attendanceSchema>;
export type LeaveInput = z.infer<typeof leaveSchema>;
export type LeaveApprovalInput = z.infer<typeof leaveApprovalSchema>;
export type ExpenseInput = z.infer<typeof expenseSchema>;
export type PayrollItemInput = z.infer<typeof payrollItemSchema>;

export function getZodErrorMessage(error: unknown): string {
  if (error && typeof error === 'object' && 'issues' in error) {
    const issues = (error as { issues: Array<{ message: string }> }).issues;
    return issues[0]?.message || 'Validation error';
  }
  return 'Validation error';
}
