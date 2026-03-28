import 'dotenv/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import postgres from 'pg';
import * as schema from '../src/schemas/db';
import { sql } from 'drizzle-orm';

const pool = new postgres.Pool({
  connectionString: process.env.DATABASE_URL!,
});

const db = drizzle({ client: pool, schema });

const COMPANY_ID = '0955aca7-38c5-4c5c-bc2c-7a75826a939a' as string;

async function main() {
  console.log('Adding dummy data for company:', COMPANY_ID);

  const dummyUsers = await db.insert(schema.users).values([
    {
      email: 'john.doe@example.com',
      passwordHash: '$2a$10$dummyhash12345678901234567890123456789012345678901234',
      name: 'John Doe',
      role: 'admin',
    },
    {
      email: 'jane.smith@example.com',
      passwordHash: '$2a$10$dummyhash12345678901234567890123456789012345678901234',
      name: 'Jane Smith',
      role: 'manager',
    },
    {
      email: 'bob.wilson@example.com',
      passwordHash: '$2a$10$dummyhash12345678901234567890123456789012345678901234',
      name: 'Bob Wilson',
      role: 'employee',
    },
    {
      email: 'alice.brown@example.com',
      passwordHash: '$2a$10$dummyhash12345678901234567890123456789012345678901234',
      name: 'Alice Brown',
      role: 'employee',
    },
    {
      email: 'charlie.davis@example.com',
      passwordHash: '$2a$10$dummyhash12345678901234567890123456789012345678901234',
      name: 'Charlie Davis',
      role: 'employee',
    },
  ]).returning({ id: schema.users.id, email: schema.users.email });

  console.log('Created users:', dummyUsers.length);

  const dummyEmployees = await db.insert(schema.employees).values([
    {
      companyId: COMPANY_ID,
      employeeId: 'EMP001',
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@example.com',
      phone: '+91-9876543210',
      designation: 'Software Engineer',
      department: 'Engineering',
      joinDate: '2023-01-15',
      salaryType: 'monthly',
      baseSalary: '75000.00',
      bankName: 'HDFC Bank',
      bankAccount: '123456789012',
      aadharCard: '1234-5678-9012',
      panCard: 'ABCDE1234F',
      status: 'active',
    },
    {
      companyId: COMPANY_ID,
      employeeId: 'EMP002',
      firstName: 'Jane',
      lastName: 'Smith',
      email: 'jane.smith@example.com',
      phone: '+91-9876543211',
      designation: 'Project Manager',
      department: 'Operations',
      joinDate: '2022-06-01',
      salaryType: 'monthly',
      baseSalary: '90000.00',
      bankName: 'ICICI Bank',
      bankAccount: '123456789013',
      aadharCard: '1234-5678-9013',
      panCard: 'ABCDE1235F',
      status: 'active',
    },
    {
      companyId: COMPANY_ID,
      employeeId: 'EMP003',
      firstName: 'Bob',
      lastName: 'Wilson',
      email: 'bob.wilson@example.com',
      phone: '+91-9876543212',
      designation: 'HR Executive',
      department: 'Human Resources',
      joinDate: '2023-03-20',
      salaryType: 'monthly',
      baseSalary: '50000.00',
      bankName: 'SBI',
      bankAccount: '123456789014',
      aadharCard: '1234-5678-9014',
      panCard: 'ABCDE1236F',
      status: 'active',
    },
    {
      companyId: COMPANY_ID,
      employeeId: 'EMP004',
      firstName: 'Alice',
      lastName: 'Brown',
      email: 'alice.brown@example.com',
      phone: '+91-9876543213',
      designation: 'UI/UX Designer',
      department: 'Design',
      joinDate: '2023-07-10',
      salaryType: 'monthly',
      baseSalary: '65000.00',
      bankName: 'Axis Bank',
      bankAccount: '123456789015',
      aadharCard: '1234-5678-9015',
      panCard: 'ABCDE1237F',
      status: 'active',
    },
    {
      companyId: COMPANY_ID,
      employeeId: 'EMP005',
      firstName: 'Charlie',
      lastName: 'Davis',
      email: 'charlie.davis@example.com',
      phone: '+91-9876543214',
      designation: 'Data Analyst',
      department: 'Analytics',
      joinDate: '2024-01-05',
      salaryType: 'monthly',
      baseSalary: '55000.00',
      bankName: 'Kotak Bank',
      bankAccount: '123456789016',
      aadharCard: '1234-5678-9016',
      panCard: 'ABCDE1238F',
      status: 'active',
    },
  ]).returning({ id: schema.employees.id, employeeId: schema.employees.employeeId });

  console.log('Created employees:', dummyEmployees.length);

  const today = new Date();
  const attendanceRecords: any[] = [];
  for (const emp of dummyEmployees) {
    for (let i = 0; i < 20; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      
      const isWeekend = date.getDay() === 0 || date.getDay() === 6;
      const isAbsent = Math.random() < 0.1;
      
      if (!isWeekend && !isAbsent) {
        const checkInHour = 8 + Math.floor(Math.random() * 3);
        const checkInMin = Math.floor(Math.random() * 60);
        const checkOutHour = checkInHour + 8 + Math.floor(Math.random() * 2);
        const checkOutMin = Math.floor(Math.random() * 60);
        
        attendanceRecords.push({
          employeeId: emp.id,
          date: dateStr,
          checkIn: `${checkInHour.toString().padStart(2, '0')}:${checkInMin.toString().padStart(2, '0')}:00`,
          checkOut: `${checkOutHour.toString().padStart(2, '0')}:${checkOutMin.toString().padStart(2, '0')}:00`,
          hoursWorked: String(checkOutHour - checkInHour + (checkOutMin - checkInMin) / 60),
          status: checkInHour > 9 ? 'late' : 'present',
          overtimeHours: Math.random() > 0.7 ? String(Math.floor(Math.random() * 4) + 1) : '0',
        } as typeof attendanceRecords[number]);
      } else if (isWeekend) {
        attendanceRecords.push({
          employeeId: emp.id,
          date: dateStr,
          status: 'absent',
          hoursWorked: '0',
          overtimeHours: '0',
        } as typeof attendanceRecords[number]);
      } else {
        attendanceRecords.push({
          employeeId: emp.id,
          date: dateStr,
          status: 'absent',
          hoursWorked: '0',
          overtimeHours: '0',
        } as typeof attendanceRecords[number]);
      }
    }
  }

  await db.insert(schema.attendance).values(attendanceRecords);
  console.log('Created attendance records:', attendanceRecords.length);

  const leaveRecords = [
    {
      employeeId: dummyEmployees[0].id,
      leaveType: sql`'sick'`,
      startDate: '2024-02-10',
      endDate: '2024-02-12',
      days: '3',
      reason: 'Medical leave',
      status: sql`'approved'`,
    },
    {
      employeeId: dummyEmployees[2].id,
      leaveType: sql`'casual'`,
      startDate: '2024-03-15',
      endDate: '2024-03-17',
      days: '3',
      reason: 'Personal work',
      status: sql`'approved'`,
    },
    {
      employeeId: dummyEmployees[3].id,
      leaveType: sql`'annual'`,
      startDate: '2024-04-01',
      endDate: '2024-04-10',
      days: '10',
      reason: 'Family vacation',
      status: sql`'approved'`,
    },
    {
      employeeId: dummyEmployees[4].id,
      leaveType: sql`'sick'`,
      startDate: '2024-02-20',
      endDate: '2024-02-21',
      days: '2',
      reason: 'Doctor appointment',
      status: sql`'pending'`,
    },
  ];

  await db.insert(schema.leaves).values(leaveRecords);
  console.log('Created leave records:', leaveRecords.length);

  const expenseRecords = [
    {
      companyId: COMPANY_ID,
      category: sql`'salary'`,
      description: 'Monthly salary payment',
      amount: '500000.00',
      expenseDate: '2024-03-01',
      vendor: 'Internal',
      createdBy: dummyUsers[0].id,
    },
    {
      companyId: COMPANY_ID,
      category: sql`'rent'`,
      description: 'Office rent for March 2024',
      amount: '75000.00',
      expenseDate: '2024-03-05',
      vendor: 'ABC Properties',
      createdBy: dummyUsers[0].id,
    },
    {
      companyId: COMPANY_ID,
      category: sql`'utilities'`,
      description: 'Electricity bill',
      amount: '15000.00',
      expenseDate: '2024-03-10',
      vendor: 'Power Corp',
      createdBy: dummyUsers[0].id,
    },
    {
      companyId: COMPANY_ID,
      category: sql`'supplies'`,
      description: 'Office supplies and stationery',
      amount: '8500.00',
      expenseDate: '2024-03-12',
      vendor: 'Office Depot',
      createdBy: dummyUsers[1].id,
    },
    {
      companyId: COMPANY_ID,
      category: sql`'travel'`,
      description: 'Client meeting travel expenses',
      amount: '12000.00',
      expenseDate: '2024-03-15',
      vendor: 'Various',
      createdBy: dummyUsers[1].id,
    },
    {
      companyId: COMPANY_ID,
      category: sql`'software'`,
      description: 'Software subscription - Adobe CC',
      amount: '6000.00',
      expenseDate: '2024-03-18',
      vendor: 'Adobe',
      createdBy: dummyUsers[1].id,
    },
    {
      companyId: COMPANY_ID,
      category: sql`'marketing'`,
      description: 'Digital marketing campaign',
      amount: '25000.00',
      expenseDate: '2024-03-20',
      vendor: 'Media Agency',
      createdBy: dummyUsers[0].id,
    },
    {
      companyId: COMPANY_ID,
      category: sql`'other'`,
      description: 'Miscellaneous expenses',
      amount: '3500.00',
      expenseDate: '2024-03-25',
      vendor: 'Various',
      createdBy: dummyUsers[1].id,
    },
  ];

  await db.insert(schema.expenses).values(expenseRecords);
  console.log('Created expense records:', expenseRecords.length);

  console.log('\nDummy data added successfully!');
  console.log(`- Company ID: ${COMPANY_ID}`);
  console.log(`- Users: ${dummyUsers.length}`);
  console.log(`- Employees: ${dummyEmployees.length}`);
  console.log(`- Attendance records: ${attendanceRecords.length}`);
  console.log(`- Leave records: ${leaveRecords.length}`);
  console.log(`- Expense records: ${expenseRecords.length}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => {
    pool.end();
  });
