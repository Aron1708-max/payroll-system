# Employee Payroll System - Specification

## 1. Project Overview

**Project Name:** Employee Payroll System  
**Stack:** Next.js 14 (App Router), TypeScript, DrizzleORM, Neon Postgres, Vercel  
**Aesthetic:** Organic Minimalist - warm, approachable feel with earthy tones, natural textures, and refined typography

### Core Concept
A comprehensive payroll management system allowing companies to manage employees, run payroll cycles, track attendance/leaves, and generate financial reports.

---

## 2. Database Schema

### Tables

#### `users`
| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key |
| email | varchar(255) | Unique, indexed |
| password_hash | varchar(255) | Bcrypt hashed |
| name | varchar(255) | Full name |
| role | enum('admin', 'manager', 'employee') | User role |
| created_at | timestamp | Creation time |
| updated_at | timestamp | Last update |

#### `companies`
| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key |
| name | varchar(255) | Company name |
| address | text | Company address |
| phone | varchar(50) | Contact phone |
| email | varchar(255) | Company email |
| tax_id | varchar(50) | Tax identification |
| created_at | timestamp | Creation time |

#### `company_users`
| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key |
| user_id | uuid | FK to users |
| company_id | uuid | FK to companies |
| role | enum('owner', 'admin', 'manager') | Company role |

#### `employees`
| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key |
| company_id | uuid | FK to companies |
| employee_id | varchar(50) | Internal employee ID |
| first_name | varchar(100) | First name |
| last_name | varchar(100) | Last name |
| email | varchar(255) | Personal email |
| phone | varchar(50) | Phone number |
| designation | varchar(100) | Job title |
| department | varchar(100) | Department |
| join_date | date | Date of joining |
| salary_type | enum('monthly', 'hourly') | Salary type |
| base_salary | decimal(12,2) | Base salary |
| bank_name | varchar(100) | Bank name |
| bank_account | varchar(50) | Account number |
| aadhar_card | varchar(50) | Aadhar number (encrypted) |
| pan_card | varchar(50) | PAN number |
| status | enum('active', 'inactive', 'terminated') | Employment status |
| created_at | timestamp | Creation time |
| updated_at | timestamp | Last update |

#### `attendance`
| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key |
| employee_id | uuid | FK to employees |
| date | date | Attendance date |
| check_in | time | Check in time |
| check_out | time | Check out time |
| hours_worked | decimal(5,2) | Total hours |
| status | enum('present', 'absent', 'late', 'half_day') | Day status |
| overtime_hours | decimal(5,2) | Overtime hours |
| created_at | timestamp | Creation time |

#### `leaves`
| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key |
| employee_id | uuid | FK to employees |
| leave_type | enum('sick', 'casual', 'annual', 'unpaid') | Leave type |
| start_date | date | Leave start |
| end_date | date | Leave end |
| days | decimal(5,2) | Number of days |
| reason | text | Leave reason |
| status | enum('pending', 'approved', 'rejected') | Approval status |
| approved_by | uuid | FK to users |
| approved_at | timestamp | Approval time |

#### `payroll_runs`
| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key |
| company_id | uuid | FK to companies |
| payroll_month | date | Month (first day) |
| total_employees | integer | Employee count |
| total_gross | decimal(14,2) | Total gross |
| total_deductions | decimal(14,2) | Total deductions |
| total_net | decimal(14,2) | Total net pay |
| status | enum('draft', 'processing', 'completed') | Run status |
| processed_by | uuid | FK to users |
| processed_at | timestamp | Processing time |
| created_at | timestamp | Creation time |

#### `payroll_items`
| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key |
| payroll_run_id | uuid | FK to payroll_runs |
| employee_id | uuid | FK to employees |
| base_salary | decimal(12,2) | Base salary |
| overtime_pay | decimal(10,2) | Overtime amount |
| bonuses | decimal(10,2) | Bonus amount |
| allowances | decimal(10,2) | Allowances |
| gross_salary | decimal(14,2) | Gross salary |
| tax_deduction | decimal(10,2) | Tax |
| provident_fund | decimal(10,2) | PF |
| insurance | decimal(10,2) | Insurance |
| other_deductions | decimal(10,2) | Other deductions |
| total_deductions | decimal(14,2) | Total deductions |
| net_salary | decimal(14,2) | Net salary |
| created_at | timestamp | Creation time |

#### `expenses`
| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key |
| company_id | uuid | FK to companies |
| category | varchar(100) | Expense category |
| description | text | Description |
| amount | decimal(12,2) | Amount |
| expense_date | date | Date of expense |
| vendor | varchar(255) | Vendor name |
| attachment_url | varchar(500) | Receipt URL |
| created_by | uuid | FK to users |
| created_at | timestamp | Creation time |

---

## 3. UI/UX Design - Organic Minimalist

### Color Palette
- **Primary:** `#2D5A3D` (Deep forest green)
- **Primary Light:** `#4A7C5B` (Sage green)
- **Secondary:** `#8B7355` (Warm brown)
- **Accent:** `#D4A574` (Warm terracotta)
- **Background:** `#FAF8F5` (Warm off-white/cream)
- **Surface:** `#FFFFFF` (Pure white for cards)
- **Surface Alt:** `#F5F2ED` (Slightly darker cream)
- **Text Primary:** `#1A1A1A` (Near black)
- **Text Secondary:** `#6B6B6B` (Medium gray)
- **Text Muted:** `#9A9A9A` (Light gray)
- **Success:** `#3D8B5A` (Green)
- **Warning:** `#D4A574` (Amber)
- **Error:** `#C45C4A` (Muted red)
- **Border:** `#E8E4DE` (Warm gray border)

### Typography
- **Display Font:** "Fraunces" (Google Fonts) - Elegant serif for headings
- **Body Font:** "Source Sans 3" (Google Fonts) - Clean, readable sans-serif
- **Monospace:** "JetBrains Mono" - For numbers/codes

### Font Sizes
- Display: 48px / 3rem
- H1: 36px / 2.25rem
- H2: 28px / 1.75rem
- H3: 22px / 1.375rem
- Body: 16px / 1rem
- Small: 14px / 0.875rem
- Caption: 12px / 0.75rem

### Spacing System (8px base)
- xs: 4px
- sm: 8px
- md: 16px
- lg: 24px
- xl: 32px
- 2xl: 48px
- 3xl: 64px

### Visual Effects
- Border radius: 8px (cards), 6px (buttons), 4px (inputs)
- Box shadows: Subtle, warm-toned
  - sm: `0 1px 3px rgba(45, 90, 61, 0.08)`
  - md: `0 4px 12px rgba(45, 90, 61, 0.1)`
  - lg: `0 8px 24px rgba(45, 90, 61, 0.12)`
- Transitions: 200ms ease-out (all interactive elements)
- Subtle grain texture overlay on background

---

## 4. Application Structure

### Pages

#### Public
- `/` - Landing page (before login)
- `/login` - Login page
- `/register` - Registration page
- `/forgot-password` - Password reset

#### Authenticated (Dashboard Layout)
- `/dashboard` - Overview with stats
- `/employees` - Employee list
- `/employees/new` - Add employee
- `/employees/[id]` - Employee details
- `/employees/[id]/edit` - Edit employee
- `/attendance` - Attendance calendar
- `/attendance/record` - Manual attendance entry
- `/leaves` - Leave requests
- `/leaves/approve/[id]` - Approve/reject leave
- `/payroll` - Payroll runs list
- `/payroll/new` - Create new payroll run
- `/payroll/[id]` - Payroll run details
- `/expenses` - Expense management
- `/expenses/new` - Add expense
- `/reports` - Financial reports
- `/settings` - Company settings
- `/settings/profile` - User profile

---

## 5. Security Features

### Authentication
- Password hashing with bcrypt (12 rounds)
- JWT tokens with short expiry (15 min access, 7 day refresh)
- Secure httpOnly cookies
- Rate limiting on auth endpoints
- CSRF protection

### Authorization
- Role-based access control (RBAC)
- Company-level data isolation
- Row-level security in queries

### Data Protection
- Input validation with Zod
- SQL injection prevention via Drizzle ORM
- XSS prevention (React handles escaping)
- Sensitive data encryption at rest

### Edge Cases Handled
- Concurrent payroll run prevention
- Employee deletion with payroll history
- Leave balance calculations
- Salary changes mid-month
- Leap year/month-end date handling

---

## 6. API Routes

### Auth
- POST `/api/auth/register` - Create account
- POST `/api/auth/login` - Login
- POST `/api/auth/logout` - Logout
- POST `/api/auth/refresh` - Refresh token
- POST `/api/auth/forgot-password` - Request reset
- POST `/api/auth/reset-password` - Reset password

### Companies
- GET `/api/companies` - List user's companies
- POST `/api/companies` - Create company
- GET `/api/companies/[id]` - Get company
- PUT `/api/companies/[id]` - Update company

### Employees
- GET `/api/employees` - List employees (paginated)
- POST `/api/employees` - Create employee
- GET `/api/employees/[id]` - Get employee
- PUT `/api/employees/[id]` - Update employee
- DELETE `/api/employees/[id]` - Deactivate employee

### Attendance
- GET `/api/attendance` - Get attendance records
- POST `/api/attendance` - Record attendance
- PUT `/api/attendance/[id]` - Update attendance

### Leaves
- GET `/api/leaves` - List leave requests
- POST `/api/leaves` - Submit leave request
- PUT `/api/leaves/[id]` - Update leave status

### Payroll
- GET `/api/payroll` - List payroll runs
- POST `/api/payroll` - Create payroll run
- GET `/api/payroll/[id]` - Get payroll details
- POST `/api/payroll/[id]/process` - Process payroll

### Expenses
- GET `/api/expenses` - List expenses
- POST `/api/expenses` - Add expense
- DELETE `/api/expenses/[id]` - Delete expense

---

## 7. Acceptance Criteria

1. User can register and login securely
2. User can create multiple companies
3. User can add employees with all required details
4. User can record daily attendance
5. User can submit and approve leave requests
6. User can run monthly payroll
7. System calculates correct salary with deductions
8. User can manage expenses
9. User can view financial reports
10. All data is properly isolated between companies
11. UI follows Organic Minimalist aesthetic
12. Application is responsive and works on mobile
13. Application deploys successfully to Vercel
