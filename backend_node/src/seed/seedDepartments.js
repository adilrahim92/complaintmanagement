const dotenv = require("dotenv");
dotenv.config();

const connectDB = require("../config/db");
const Department = require("../models/Department");

const departments = [
  {
    name: "IT Department",
    description: "Handles university portal, network, WiFi, and lab system complaints."
  },
  {
    name: "Maintenance Department",
    description: "Handles classrooms, AC/fans, furniture, and infrastructure issues."
  },
  {
    name: "Student Affairs",
    description: "Handles student conduct, support, and welfare related complaints."
  },
  {
    name: "Transport",
    description: "Handles university transport, bus schedules, and route related complaints."
  },
  {
    name: "Hostel",
    description: "Handles hostel rooms, facilities, and accommodation related complaints."
  },
  {
    name: "Accounts",
    description: "Handles fee vouchers, billing, payments, and account record issues."
  },
  {
    name: "Examination",
    description: "Handles exam schedules, results, admit cards, and assessment process complaints."
  },
  {
    name: "Library",
    description: "Handles library access, book availability, fines, and reading space complaints."
  },
  {
    name: "Account",
    description: "Handles general account office issues and financial record support requests."
  }
];

const seedDepartments = async () => {
  try {
    await connectDB();

    for (const department of departments) {
      await Department.updateOne({ name: department.name }, department, { upsert: true });
    }

    console.log("Departments seeded successfully.");
    process.exit(0);
  } catch (error) {
    console.error("Department seeding failed:", error.message);
    process.exit(1);
  }
};

seedDepartments();
