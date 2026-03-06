import { pgTable, uuid, varchar, text, timestamp, date, time, decimal, integer, pgEnum, boolean } from 'drizzle-orm/pg-core';

export const userRoleEnum = pgEnum('user_role', ['admin', 'manager', 'employee']);
export const companyRoleEnum = pgEnum('company_role', ['owner', 'admin', 'manager']);
export const salaryTypeEnum = pgEnum('salary_type', ['monthly', 'hourly']);
export const employeeStatusEnum = pgEnum('employee_status', ['active', 'inactive', 'terminated']);
export const attendanceStatusEnum = pgEnum('attendance_status', ['present', 'absent', 'late', 'half_day']);
export const leaveTypeEnum = pgEnum('leave_type', ['sick', 'casual', 'annual', 'unpaid']);
export const leaveStatusEnum = pgEnum('leave_status', ['pending', 'approved', 'rejected']);
export const payrollStatusEnum = pgEnum('payroll_status', ['draft', 'processing', 'completed']);
export const expenseCategoryEnum = pgEnum('expense_category', [
  'salary', 'rent', 'utilities', 'supplies', 'travel', 'marketing', 'software', 'other'
]);

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  role: userRoleEnum('role').default('employee').notNull(),
  emailVerified: boolean('email_verified').default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const companies = pgTable('companies', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 255 }).notNull(),
  address: text('address'),
  phone: varchar('phone', { length: 50 }),
  email: varchar('email', { length: 255 }),
  taxId: varchar('tax_id', { length: 50 }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const companyUsers = pgTable('company_users', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  companyId: uuid('company_id').notNull().references(() => companies.id, { onDelete: 'cascade' }),
  role: companyRoleEnum('role').default('manager').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const employees = pgTable('employees', {
  id: uuid('id').primaryKey().defaultRandom(),
  companyId: uuid('company_id').notNull().references(() => companies.id, { onDelete: 'cascade' }),
  employeeId: varchar('employee_id', { length: 50 }).notNull(),
  firstName: varchar('first_name', { length: 100 }).notNull(),
  lastName: varchar('last_name', { length: 100 }).notNull(),
  email: varchar('email', { length: 255 }),
  phone: varchar('phone', { length: 50 }),
  designation: varchar('designation', { length: 100 }),
  department: varchar('department', { length: 100 }),
  joinDate: date('join_date').notNull(),
  salaryType: salaryTypeEnum('salary_type').default('monthly').notNull(),
  baseSalary: decimal('base_salary', { precision: 12, scale: 2 }).notNull(),
  bankName: varchar('bank_name', { length: 100 }),
  bankAccount: varchar('bank_account', { length: 50 }),
  aadharCard: varchar('aadhar_card', { length: 50 }),
  panCard: varchar('pan_card', { length: 50 }),
  status: employeeStatusEnum('status').default('active').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const attendance = pgTable('attendance', {
  id: uuid('id').primaryKey().defaultRandom(),
  employeeId: uuid('employee_id').notNull().references(() => employees.id, { onDelete: 'cascade' }),
  date: date('date').notNull(),
  checkIn: time('check_in'),
  checkOut: time('check_out'),
  hoursWorked: decimal('hours_worked', { precision: 5, scale: 2 }),
  status: attendanceStatusEnum('status').default('present').notNull(),
  overtimeHours: decimal('overtime_hours', { precision: 5, scale: 2 }).default('0'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const leaves = pgTable('leaves', {
  id: uuid('id').primaryKey().defaultRandom(),
  employeeId: uuid('employee_id').notNull().references(() => employees.id, { onDelete: 'cascade' }),
  leaveType: leaveTypeEnum('leave_type').notNull(),
  startDate: date('start_date').notNull(),
  endDate: date('end_date').notNull(),
  days: decimal('days', { precision: 5, scale: 2 }).notNull(),
  reason: text('reason'),
  status: leaveStatusEnum('status').default('pending').notNull(),
  approvedBy: uuid('approved_by'),
  approvedAt: timestamp('approved_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const payrollRuns = pgTable('payroll_runs', {
  id: uuid('id').primaryKey().defaultRandom(),
  companyId: uuid('company_id').notNull().references(() => companies.id, { onDelete: 'cascade' }),
  payrollMonth: date('payroll_month').notNull(),
  totalEmployees: integer('total_employees').default(0),
  totalGross: decimal('total_gross', { precision: 14, scale: 2 }).default('0'),
  totalDeductions: decimal('total_deductions', { precision: 14, scale: 2 }).default('0'),
  totalNet: decimal('total_net', { precision: 14, scale: 2 }).default('0'),
  status: payrollStatusEnum('status').default('draft').notNull(),
  processedBy: uuid('processed_by'),
  processedAt: timestamp('processed_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const payrollItems = pgTable('payroll_items', {
  id: uuid('id').primaryKey().defaultRandom(),
  payrollRunId: uuid('payroll_run_id').notNull().references(() => payrollRuns.id, { onDelete: 'cascade' }),
  employeeId: uuid('employee_id').notNull().references(() => employees.id, { onDelete: 'cascade' }),
  baseSalary: decimal('base_salary', { precision: 12, scale: 2 }).notNull(),
  overtimePay: decimal('overtime_pay', { precision: 10, scale: 2 }).default('0'),
  bonuses: decimal('bonuses', { precision: 10, scale: 2 }).default('0'),
  allowances: decimal('allowances', { precision: 10, scale: 2 }).default('0'),
  grossSalary: decimal('gross_salary', { precision: 14, scale: 2 }).notNull(),
  taxDeduction: decimal('tax_deduction', { precision: 10, scale: 2 }).default('0'),
  providentFund: decimal('provident_fund', { precision: 10, scale: 2 }).default('0'),
  insurance: decimal('insurance', { precision: 10, scale: 2 }).default('0'),
  otherDeductions: decimal('other_deductions', { precision: 10, scale: 2 }).default('0'),
  totalDeductions: decimal('total_deductions', { precision: 14, scale: 2 }).notNull(),
  netSalary: decimal('net_salary', { precision: 14, scale: 2 }).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const expenses = pgTable('expenses', {
  id: uuid('id').primaryKey().defaultRandom(),
  companyId: uuid('company_id').notNull().references(() => companies.id, { onDelete: 'cascade' }),
  category: expenseCategoryEnum('category').notNull(),
  description: text('description'),
  amount: decimal('amount', { precision: 12, scale: 2 }).notNull(),
  expenseDate: date('expense_date').notNull(),
  vendor: varchar('vendor', { length: 255 }),
  attachmentUrl: varchar('attachment_url', { length: 500 }),
  createdBy: uuid('created_by').notNull().references(() => users.id),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const sessions = pgTable('sessions', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  token: varchar('token', { length: 500 }).notNull().unique(),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
