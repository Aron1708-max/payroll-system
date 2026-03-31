const PptxGenJS = require("pptxgenjs");

const pres = new PptxGenJS();
pres.layout = "LAYOUT_16x9";
pres.slideWidth = 10;
pres.slideHeight = 5.625;
pres.title = "Payroll Management System";
pres.author = "Payroll System Team";

const primaryColor = "1E3A5F";
const accentColor = "3B82F6";
const lightGray = "E5E7EB";
const white = "FFFFFF";

function addHeader(slide, title) {
  slide.addText(title, {
    x: 0.4, y: 0.25, w: 9.2, h: 0.45,
    fontSize: 26, bold: true, color: primaryColor,
    fontFace: "Arial"
  });
  slide.addShape(pres.ShapeType.rect, {
    x: 0.4, y: 0.7, w: 1.0, h: 0.03, fill: { color: accentColor }
  });
}

function createSlide1() {
  const slide = pres.addSlide();
  slide.background = { color: primaryColor };
  
  slide.addText("Payroll Management System", {
    x: 0.3, y: 1.8, w: 9.4, h: 0.7,
    fontSize: 36, bold: true, color: white,
    fontFace: "Arial", align: "center"
  });
  
  slide.addText("Comprehensive Employee & Payroll\nManagement Solution", {
    x: 0.3, y: 2.6, w: 9.4, h: 0.6,
    fontSize: 16, color: "BFDBFE",
    fontFace: "Arial", align: "center"
  });
  
  slide.addShape(pres.ShapeType.rect, {
    x: 3.5, y: 3.4, w: 3, h: 0.03, fill: { color: accentColor }
  });
  
  slide.addText("Project Presentation", {
    x: 0.3, y: 3.7, w: 9.4, h: 0.3,
    fontSize: 12, color: "94A3B8",
    fontFace: "Arial", align: "center"
  });
  
  slide.addText("2026", {
    x: 0.3, y: 4.9, w: 9.4, h: 0.25,
    fontSize: 11, color: "64748B",
    fontFace: "Arial", align: "center"
  });
}

function createSlide2() {
  const slide = pres.addSlide();
  slide.background = { color: white };
  addHeader(slide, "Introduction");
  
  const introText = "The Payroll Management System is a modern, web-based application designed to streamline and automate payroll processing for businesses of all sizes.";
  
  slide.addText(introText, {
    x: 0.4, y: 1.0, w: 9.2, h: 0.7,
    fontSize: 13, color: "374151",
    fontFace: "Arial"
  });
  
  const introText2 = "Built with cutting-edge technologies, it provides comprehensive solutions for managing employee data, attendance, leaves, payroll, and expenses.";
  
  slide.addText(introText2, {
    x: 0.4, y: 1.7, w: 9.2, h: 0.6,
    fontSize: 13, color: "374151",
    fontFace: "Arial"
  });
  
  const introText3 = "The system supports multi-company functionality, allowing users to manage multiple organizations from a single platform.";
  
  slide.addText(introText3, {
    x: 0.4, y: 2.3, w: 9.2, h: 0.5,
    fontSize: 13, color: "374151",
    fontFace: "Arial"
  });
  
  slide.addShape(pres.ShapeType.roundRect, {
    x: 0.4, y: 3.2, w: 9.2, h: 1.9, fill: { color: lightGray }
  });
  
  slide.addText("KEY HIGHLIGHTS", {
    x: 0.5, y: 3.4, w: 8.8, h: 0.3,
    fontSize: 10, bold: true, color: primaryColor,
    fontFace: "Arial"
  });
  
  slide.addText("Single Platform   |   Multi-Company   |   Secure   |   Fast   |   Analytics", {
    x: 0.5, y: 3.8, w: 8.8, h: 0.4,
    fontSize: 12, color: primaryColor,
    fontFace: "Arial"
  });
  
  slide.addText("Automated Payroll   |   Employee Management   |   Attendance Tracking", {
    x: 0.5, y: 4.3, w: 8.8, h: 0.4,
    fontSize: 12, color: primaryColor,
    fontFace: "Arial"
  });
}

function createSlide3() {
  const slide = pres.addSlide();
  slide.background = { color: white };
  addHeader(slide, "Objectives");
  
  const objectives = [
    { title: "Automate Payroll Processing", desc: "Eliminate manual calculations and reduce errors" },
    { title: "Multi-Company Support", desc: "Manage multiple companies from single dashboard" },
    { title: "Employee Self-Service", desc: "Easy access to payroll information" },
    { title: "Compliance & Security", desc: "Ensure data security and regulatory compliance" },
    { title: "Real-time Analytics", desc: "Generate insightful reports on payroll & expenses" },
    { title: "Streamline Operations", desc: "Reduce administrative workload" }
  ];
  
  let yPos = 1.0;
  objectives.forEach((obj, i) => {
    slide.addShape(pres.ShapeType.roundRect, {
      x: 0.4, y: yPos, w: 9.2, h: 0.68, fill: { color: i % 2 === 0 ? lightGray : white }
    });
    
    slide.addText((i + 1).toString(), {
      x: 0.5, y: yPos + 0.15, w: 0.35, h: 0.38,
      fontSize: 14, bold: true, color: accentColor
    });
    
    slide.addText(obj.title, {
      x: 1.0, y: yPos + 0.08, w: 8.4, h: 0.32,
      fontSize: 13, bold: true, color: primaryColor,
      fontFace: "Arial"
    });
    
    slide.addText(obj.desc, {
      x: 1.0, y: yPos + 0.38, w: 8.4, h: 0.28,
      fontSize: 11, color: "6B7280",
      fontFace: "Arial"
    });
    
    yPos += 0.72;
  });
}

function createSlide4() {
  const slide = pres.addSlide();
  slide.background = { color: white };
  addHeader(slide, "Key Features");
  
  const features = [
    { icon: "👥", title: "Employee Management", desc: "Add, edit, delete employees" },
    { icon: "📅", title: "Attendance Tracking", desc: "Track check-in/check-out" },
    { icon: "🏖️", title: "Leave Management", desc: "Leave requests workflow" },
    { icon: "💰", title: "Payroll Processing", desc: "Automated salary computation" },
    { icon: "📊", title: "Reports & Analytics", desc: "Payroll trends analysis" },
    { icon: "💸", title: "Expense Tracking", desc: "Track company expenses" }
  ];
  
  let xPos = 0.4;
  let yPos = 0.95;
  
  features.forEach((feat, i) => {
    slide.addShape(pres.ShapeType.roundRect, {
      x: xPos, y: yPos, w: 2.9, h: 2.0, fill: { color: lightGray }
    });
    
    slide.addText(feat.icon, {
      x: xPos + 0.15, y: yPos + 0.1, w: 0.5, h: 0.5,
      fontSize: 22
    });
    
    slide.addText(feat.title, {
      x: xPos + 0.1, y: yPos + 0.7, w: 2.7, h: 0.35,
      fontSize: 11, bold: true, color: primaryColor,
      fontFace: "Arial", align: "center"
    });
    
    slide.addText(feat.desc, {
      x: xPos + 0.1, y: yPos + 1.1, w: 2.7, h: 0.6,
      fontSize: 10, color: "6B7280",
      fontFace: "Arial", align: "center"
    });
    
    if (i % 3 === 2) {
      xPos = 0.4;
      yPos += 2.15;
    } else {
      xPos += 3.05;
    }
  });
  
  slide.addShape(pres.ShapeType.roundRect, {
    x: 0.4, y: 5.1, w: 9.2, h: 0.45, fill: { color: primaryColor }
  });
  
  slide.addText("🏢 Multi-Company Support   |   🔐 JWT Security", {
    x: 0.4, y: 5.15, w: 9.2, h: 0.4,
    fontSize: 12, color: white, align: "center"
  });
}

function createSlide5() {
  const slide = pres.addSlide();
  slide.background = { color: white };
  addHeader(slide, "System Architecture");
  
  slide.addShape(pres.ShapeType.roundRect, {
    x: 0.3, y: 1.0, w: 2.7, h: 3.8, fill: { color: accentColor }
  });
  slide.addText("Frontend", {
    x: 0.3, y: 1.1, w: 2.7, h: 0.35,
    fontSize: 14, bold: true, color: white, align: "center"
  });
  slide.addText("• Next.js 16\n• React 19\n• Tailwind CSS\n• TypeScript", {
    x: 0.4, y: 1.6, w: 2.5, h: 2.2,
    fontSize: 10, color: white,
    fontFace: "Arial", lineSpacing: 18
  });
  
  slide.addText("→", {
    x: 3.1, y: 2.5, w: 0.5, h: 0.5,
    fontSize: 22, color: primaryColor, align: "center"
  });
  
  slide.addShape(pres.ShapeType.roundRect, {
    x: 3.6, y: 1.0, w: 2.7, h: 3.8, fill: { color: primaryColor }
  });
  slide.addText("Backend", {
    x: 3.6, y: 1.1, w: 2.7, h: 0.35,
    fontSize: 14, bold: true, color: white, align: "center"
  });
  slide.addText("• Next.js API\n• JWT Auth\n• Zod Validation\n• REST APIs", {
    x: 3.7, y: 1.6, w: 2.5, h: 2.2,
    fontSize: 10, color: white,
    fontFace: "Arial", lineSpacing: 18
  });
  
  slide.addText("→", {
    x: 6.4, y: 2.5, w: 0.5, h: 0.5,
    fontSize: 22, color: primaryColor, align: "center"
  });
  
  slide.addShape(pres.ShapeType.roundRect, {
    x: 6.9, y: 1.0, w: 2.7, h: 3.8, fill: { color: "10B981" }
  });
  slide.addText("Database", {
    x: 6.9, y: 1.1, w: 2.7, h: 0.35,
    fontSize: 14, bold: true, color: white, align: "center"
  });
  slide.addText("• PostgreSQL\n• Neon DB\n• Drizzle ORM", {
    x: 7.0, y: 1.6, w: 2.5, h: 2.0,
    fontSize: 10, color: white,
    fontFace: "Arial", lineSpacing: 18
  });
}

function createSlide6() {
  const slide = pres.addSlide();
  slide.background = { color: white };
  addHeader(slide, "Technology Stack");
  
  const categories = [
    { title: "Frontend", color: accentColor, items: ["Next.js 16", "React 19", "TypeScript", "Tailwind CSS"] },
    { title: "Backend", color: primaryColor, items: ["Next.js API", "JWT Auth", "Zod Validation", "REST APIs"] },
    { title: "Database", color: "10B981", items: ["PostgreSQL", "Neon DB", "Drizzle ORM", "UUID Keys"] },
    { title: "Security", color: "8B5CF6", items: ["BcryptJS", "JWT Tokens", "HTTPOnly", "Hashing"] }
  ];
  
  let xPos = 0.3;
  categories.forEach((cat, i) => {
    slide.addShape(pres.ShapeType.roundRect, {
      x: xPos, y: 0.95, w: 2.35, h: 4.0, fill: { color: cat.color }
    });
    
    slide.addText(cat.title, {
      x: xPos, y: 1.1, w: 2.35, h: 0.35,
      fontSize: 13, bold: true, color: white, align: "center"
    });
    
    cat.items.forEach((item, j) => {
      slide.addText(`• ${item}`, {
        x: xPos + 0.1, y: 1.6 + (j * 0.6), w: 2.15, h: 0.5,
        fontSize: 10, color: white,
        fontFace: "Arial"
      });
    });
    
    xPos += 2.4;
  });
}

function createSlide7() {
  const slide = pres.addSlide();
  slide.background = { color: white };
  addHeader(slide, "Database Schema");
  
  const tables = [
    { name: "users", fields: "id, email, name, role" },
    { name: "companies", fields: "id, name, address, phone" },
    { name: "companyUsers", fields: "userId, companyId, role" },
    { name: "employees", fields: "employeeId, name, salary" },
    { name: "attendance", fields: "date, checkIn, checkOut" },
    { name: "leaves", fields: "type, startDate, status" },
    { name: "payrollRuns", fields: "month, total, status" },
    { name: "expenses", fields: "category, amount, date" }
  ];
  
  let xPos = 0.3;
  let yPos = 0.95;
  
  tables.forEach((table, i) => {
    slide.addShape(pres.ShapeType.roundRect, {
      x: xPos, y: yPos, w: 2.2, h: 1.1, fill: { color: i < 4 ? primaryColor : accentColor }
    });
    
    slide.addText(table.name, {
      x: xPos, y: yPos + 0.08, w: 2.2, h: 0.3,
      fontSize: 10, bold: true, color: white, align: "center"
    });
    
    slide.addText(table.fields, {
      x: xPos + 0.05, y: yPos + 0.42, w: 2.1, h: 0.6,
      fontSize: 8, color: "E0E7FF", align: "center",
      fontFace: "Arial"
    });
    
    if (i % 4 === 3) {
      xPos = 0.3;
      yPos += 1.25;
    } else {
      xPos += 2.35;
    }
  });
}

function createSlide8() {
  const slide = pres.addSlide();
  slide.background = { color: white };
  addHeader(slide, "System Workflow");
  
  const steps = [
    { num: "1", title: "Login", desc: "User authenticates" },
    { num: "2", title: "Add Employees", desc: "HR adds details" },
    { num: "3", title: "Track Attendance", desc: "Daily attendance" },
    { num: "4", title: "Leave Requests", desc: "Request & approve" },
    { num: "5", title: "Process Payroll", desc: "Calculate salaries" },
    { num: "6", title: "Generate Reports", desc: "Analytics" }
  ];
  
  let yPos = 0.95;
  steps.forEach((step, i) => {
    slide.addShape(pres.ShapeType.ellipse, {
      x: 0.3, y: yPos + 0.1, w: 0.35, h: 0.35, fill: { color: accentColor }
    });
    slide.addText(step.num, {
      x: 0.3, y: yPos + 0.1, w: 0.35, h: 0.35,
      fontSize: 11, bold: true, color: white, align: "center"
    });
    
    slide.addText(step.title, {
      x: 0.8, y: yPos + 0.02, w: 2.2, h: 0.28,
      fontSize: 12, bold: true, color: primaryColor,
      fontFace: "Arial"
    });
    
    slide.addText(step.desc, {
      x: 0.8, y: yPos + 0.28, w: 2.2, h: 0.25,
      fontSize: 10, color: "6B7280",
      fontFace: "Arial"
    });
    
    yPos += 0.7;
  });
  
  slide.addShape(pres.ShapeType.roundRect, {
    x: 3.5, y: 0.95, w: 6.0, h: 4.1, fill: { color: lightGray }
  });
  
  slide.addText("Data Flow", {
    x: 3.5, y: 1.1, w: 6.0, h: 0.35,
    fontSize: 14, bold: true, color: primaryColor, align: "center"
  });
  
  const flowItems = [
    "User Login → JWT Token",
    "API Request with Token",
    "Token Validation",
    "Database Query",
    "Response Processing",
    "UI Update"
  ];
  
  flowItems.forEach((item, i) => {
    slide.addText(`→ ${item}`, {
      x: 3.6, y: 1.6 + (i * 0.55), w: 5.8, h: 0.4,
      fontSize: 11, color: "374151",
      fontFace: "Arial"
    });
  });
}

function createSlide9() {
  const slide = pres.addSlide();
  slide.background = { color: white };
  addHeader(slide, "Payment & Security");
  
  slide.addShape(pres.ShapeType.roundRect, {
    x: 0.3, y: 0.95, w: 4.6, h: 4.15, fill: { color: lightGray }
  });
  
  slide.addText("Payment Features", {
    x: 0.3, y: 1.1, w: 4.6, h: 0.35,
    fontSize: 14, bold: true, color: primaryColor, align: "center"
  });
  
  const paymentFeatures = [
    "Automated salary calculation",
    "Multiple salary components",
    "Tax deductions",
    "Overtime pay",
    "Bonus & allowances",
    "Bank account tracking"
  ];
  
  paymentFeatures.forEach((feat, i) => {
    slide.addText(`• ${feat}`, {
      x: 0.45, y: 1.55 + (i * 0.45), w: 4.3, h: 0.38,
      fontSize: 11, color: "374151",
      fontFace: "Arial"
    });
  });
  
  slide.addShape(pres.ShapeType.roundRect, {
    x: 5.1, y: 0.95, w: 4.6, h: 4.15, fill: { color: lightGray }
  });
  
  slide.addText("Security Features", {
    x: 5.1, y: 1.1, w: 4.6, h: 0.35,
    fontSize: 14, bold: true, color: primaryColor, align: "center"
  });
  
  const securityFeatures = [
    "JWT authentication",
    "HTTPOnly cookies",
    "Password hashing",
    "Role-based access",
    "Data isolation",
    "Session management"
  ];
  
  securityFeatures.forEach((feat, i) => {
    slide.addText(`• ${feat}`, {
      x: 5.25, y: 1.55 + (i * 0.45), w: 4.3, h: 0.38,
      fontSize: 11, color: "374151",
      fontFace: "Arial"
    });
  });
}

function createSlide10() {
  const slide = pres.addSlide();
  slide.background = { color: white };
  addHeader(slide, "Advantages & Benefits");
  
  const advantages = [
    { title: "Time Saving", value: "70%", desc: "Reduce processing time", color: accentColor },
    { title: "Error Reduction", value: "95%", desc: "Minimize errors", color: primaryColor },
    { title: "Cost Effective", value: "50%", desc: "Reduce costs", color: "10B981" },
    { title: "User Friendly", value: "Easy", desc: "Intuitive UI", color: "8B5CF6" }
  ];
  
  let xPos = 0.3;
  advantages.forEach((adv, i) => {
    slide.addShape(pres.ShapeType.roundRect, {
      x: xPos, y: 0.95, w: 2.3, h: 3.1, fill: { color: adv.color }
    });
    
    slide.addText(adv.title, {
      x: xPos, y: 1.15, w: 2.3, h: 0.3,
      fontSize: 11, bold: true, color: white, align: "center"
    });
    
    slide.addText(adv.value, {
      x: xPos, y: 1.55, w: 2.3, h: 0.7,
      fontSize: 30, bold: true, color: white, align: "center"
    });
    
    slide.addText(adv.desc, {
      x: xPos + 0.1, y: 2.4, w: 2.1, h: 0.8,
      fontSize: 10, color: white, align: "center",
      fontFace: "Arial"
    });
    
    xPos += 2.4;
  });
  
  slide.addText("Cloud-based • Scalable • Real-time • 24/7 Access", {
    x: 0.3, y: 4.5, w: 9.4, h: 0.35,
    fontSize: 11, color: primaryColor, align: "center"
  });
}

function createSlide11() {
  const slide = pres.addSlide();
  slide.background = { color: white };
  addHeader(slide, "Future Enhancements");
  
  const features = [
    { title: "Mobile App", desc: "iOS and Android applications" },
    { title: "Payment Integration", desc: "Direct bank transfers" },
    { title: "AI Analytics", desc: "Predictive analytics" },
    { title: "Multi-language", desc: "Multiple languages" },
    { title: "Employee Portal", desc: "Self-service payslips" },
    { title: "Notifications", desc: "Email and SMS alerts" }
  ];
  
  let yPos = 0.95;
  features.forEach((feat, i) => {
    slide.addShape(pres.ShapeType.roundRect, {
      x: 0.4, y: yPos, w: 9.2, h: 0.65, fill: { color: i % 2 === 0 ? lightGray : white }
    });
    
    slide.addText((i + 1).toString(), {
      x: 0.5, y: yPos + 0.15, w: 0.3, h: 0.35,
      fontSize: 12, bold: true, color: accentColor
    });
    
    slide.addText(feat.title, {
      x: 0.9, y: yPos + 0.08, w: 3, h: 0.3,
      fontSize: 12, bold: true, color: primaryColor,
      fontFace: "Arial"
    });
    
    slide.addText(feat.desc, {
      x: 4.0, y: yPos + 0.08, w: 5.4, h: 0.5,
      fontSize: 11, color: "6B7280",
      fontFace: "Arial"
    });
    
    yPos += 0.72;
  });
}

function createSlide12() {
  const slide = pres.addSlide();
  slide.background = { color: white };
  addHeader(slide, "Scope & Applications");
  
  const scopes = [
    { title: "Small Business", desc: "1-50 employees" },
    { title: "Medium Enterprise", desc: "50-500 employees" },
    { title: "Large Corporation", desc: "Multiple departments" },
    { title: "HR Agencies", desc: "Third-party services" }
  ];
  
  let xPos = 0.3;
  scopes.forEach((scope, i) => {
    slide.addShape(pres.ShapeType.roundRect, {
      x: xPos, y: 0.95, w: 4.6, h: 1.4, fill: { color: i % 2 === 0 ? accentColor : primaryColor }
    });
    
    slide.addText(scope.title, {
      x: xPos, y: 1.15, w: 4.6, h: 0.35,
      fontSize: 14, bold: true, color: white, align: "center"
    });
    
    slide.addText(scope.desc, {
      x: xPos + 0.1, y: 1.6, w: 4.4, h: 0.6,
      fontSize: 12, color: white, align: "center",
      fontFace: "Arial"
    });
    
    xPos += 4.75;
  });
  
  slide.addShape(pres.ShapeType.roundRect, {
    x: 0.3, y: 2.65, w: 9.4, h: 2.5, fill: { color: lightGray }
  });
  
  slide.addText("Industries Served", {
    x: 0.3, y: 2.85, w: 9.4, h: 0.35,
    fontSize: 14, bold: true, color: primaryColor, align: "center"
  });
  
  slide.addText("Corporate   •   Healthcare   •   Education   •   Retail   •   Manufacturing   •   IT Services", {
    x: 0.4, y: 3.4, w: 9.2, h: 0.4,
    fontSize: 11, color: primaryColor, align: "center"
  });
  
  slide.addText("And many more...", {
    x: 0.3, y: 4.3, w: 9.4, h: 0.3,
    fontSize: 10, color: "6B7280", align: "center"
  });
}

function createSlide13() {
  const slide = pres.addSlide();
  slide.background = { color: primaryColor };
  
  slide.addText("Conclusion", {
    x: 0.3, y: 0.4, w: 9.4, h: 0.45,
    fontSize: 26, bold: true, color: white,
    fontFace: "Arial"
  });
  
  slide.addShape(pres.ShapeType.rect, {
    x: 0.3, y: 0.85, w: 1.0, h: 0.03, fill: { color: accentColor }
  });
  
  const conclusionText = "The Payroll Management System is a comprehensive solution designed to meet modern workforce management needs.";
  
  slide.addText(conclusionText, {
    x: 0.3, y: 1.2, w: 9.4, h: 0.5,
    fontSize: 13, color: "E5E7EB",
    fontFace: "Arial"
  });
  
  const benefits = [
    "Efficient payroll processing",
    "Accurate compliance management",
    "Real-time analytics and reporting",
    "Scalable multi-company support"
  ];
  
  slide.addText("Key Benefits:", {
    x: 0.3, y: 1.85, w: 9.4, h: 0.3,
    fontSize: 12, bold: true, color: "BFDBFE",
    fontFace: "Arial"
  });
  
  benefits.forEach((benefit, i) => {
    slide.addText(`✓ ${benefit}`, {
      x: 0.3, y: 2.2 + (i * 0.35), w: 9.4, h: 0.3,
      fontSize: 12, color: "E5E7EB",
      fontFace: "Arial"
    });
  });
  
  slide.addShape(pres.ShapeType.roundRect, {
    x: 2.5, y: 3.8, w: 5, h: 0.7, fill: { color: accentColor }
  });
  
  slide.addText("Thank You!", {
    x: 2.5, y: 3.9, w: 5, h: 0.5,
    fontSize: 22, bold: true, color: white, align: "center"
  });
  
  slide.addText("Questions?", {
    x: 0.3, y: 4.8, w: 9.4, h: 0.25,
    fontSize: 11, color: "94A3B8", align: "center"
  });
}

// Create all slides
createSlide1();
createSlide2();
createSlide3();
createSlide4();
createSlide5();
createSlide6();
createSlide7();
createSlide8();
createSlide9();
createSlide10();
createSlide11();
createSlide12();
createSlide13();

pres.writeFile({ fileName: "Payroll_Presentation.pptx" })
  .then(() => console.log("Presentation created: Payroll_Presentation.pptx"))
  .catch(err => console.error(err));
