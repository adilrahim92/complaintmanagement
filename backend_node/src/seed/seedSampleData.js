const dotenv = require("dotenv");
dotenv.config();

const connectDB = require("../config/db");
const Department = require("../models/Department");
const User = require("../models/User");
const Complaint = require("../models/Complaint");
const Feedback = require("../models/Feedback");
const { COMPLAINT_STATUS, ROLES, PRIORITY, SENTIMENT } = require("../utils/constants");

const upsertUser = async (payload) => {
  const existing = await User.findOne({ email: payload.email }).select("+password");
  if (existing) {
    return existing;
  }
  return User.create(payload);
};

const upsertComplaintByTitle = async (payload) => {
  const existing = await Complaint.findOne({ title: payload.title });
  if (existing) {
    return existing;
  }
  return Complaint.create(payload);
};

const seedSampleData = async () => {
  try {
    await connectDB();

    const [
      itDepartment,
      maintenanceDepartment,
      studentAffairs,
      transportDepartment,
      hostelDepartment,
      accountsDepartment,
      examinationDepartment,
      libraryDepartment,
      accountDepartment
    ] = await Promise.all([
      Department.findOneAndUpdate(
        { name: "IT Department" },
        {
          name: "IT Department",
          description: "Handles university portal, network, WiFi, and lab system complaints."
        },
        { upsert: true, new: true }
      ),
      Department.findOneAndUpdate(
        { name: "Maintenance Department" },
        {
          name: "Maintenance Department",
          description: "Handles classrooms, AC/fans, furniture, and infrastructure issues."
        },
        { upsert: true, new: true }
      ),
      Department.findOneAndUpdate(
        { name: "Student Affairs" },
        {
          name: "Student Affairs",
          description: "Handles student conduct, support, and welfare related complaints."
        },
        { upsert: true, new: true }
      ),
      Department.findOneAndUpdate(
        { name: "Transport" },
        {
          name: "Transport",
          description: "Handles university transport, bus schedules, and route related complaints."
        },
        { upsert: true, new: true }
      ),
      Department.findOneAndUpdate(
        { name: "Hostel" },
        {
          name: "Hostel",
          description: "Handles hostel rooms, facilities, and accommodation related complaints."
        },
        { upsert: true, new: true }
      ),
      Department.findOneAndUpdate(
        { name: "Accounts" },
        {
          name: "Accounts",
          description: "Handles fee vouchers, billing, payments, and account record issues."
        },
        { upsert: true, new: true }
      ),
      Department.findOneAndUpdate(
        { name: "Examination" },
        {
          name: "Examination",
          description: "Handles exam schedules, results, admit cards, and assessment process complaints."
        },
        { upsert: true, new: true }
      ),
      Department.findOneAndUpdate(
        { name: "Library" },
        {
          name: "Library",
          description: "Handles library access, book availability, fines, and reading space complaints."
        },
        { upsert: true, new: true }
      ),
      Department.findOneAndUpdate(
        { name: "Account" },
        {
          name: "Account",
          description: "Handles general account office issues and financial record support requests."
        },
        { upsert: true, new: true }
      )
    ]);

    const domain = process.env.ALLOWED_EMAIL_DOMAIN || "iqra.edu.pk";

    const admin = await upsertUser({
      name: "Campus Admin",
      email: `admin@${domain}`,
      rollNumberOrEmployeeId: "ADM-001",
      password: "Password123",
      role: ROLES.ADMIN
    });

    const student = await upsertUser({
      name: "Ayesha Student",
      email: `student@${domain}`,
      rollNumberOrEmployeeId: "2022-CS-001",
      password: "Password123",
      role: ROLES.STUDENT
    });

    const faculty = await upsertUser({
      name: "Dr. Hassan Faculty",
      email: `faculty@${domain}`,
      rollNumberOrEmployeeId: "FAC-104",
      password: "Password123",
      role: ROLES.FACULTY,
      department: itDepartment._id
    });

    const maintenanceStaff = await upsertUser({
      name: "Ali Maintenance",
      email: `maintenance@${domain}`,
      rollNumberOrEmployeeId: "MNT-201",
      password: "Password123",
      role: ROLES.DEPARTMENT_STAFF,
      department: maintenanceDepartment._id
    });

    const transportStaff = await upsertUser({
      name: "Usman Transport",
      email: `transport@${domain}`,
      rollNumberOrEmployeeId: "TRN-301",
      password: "Password123",
      role: ROLES.DEPARTMENT_STAFF,
      department: transportDepartment._id
    });

    const hostelStaff = await upsertUser({
      name: "Hina Hostel Warden",
      email: `hostel@${domain}`,
      rollNumberOrEmployeeId: "HST-401",
      password: "Password123",
      role: ROLES.DEPARTMENT_STAFF,
      department: hostelDepartment._id
    });

    const accountsStaff = await upsertUser({
      name: "Noman Accounts",
      email: `accounts@${domain}`,
      rollNumberOrEmployeeId: "ACC-501",
      password: "Password123",
      role: ROLES.DEPARTMENT_STAFF,
      department: accountsDepartment._id
    });

    const examinationStaff = await upsertUser({
      name: "Sadia Exams Officer",
      email: `exams@${domain}`,
      rollNumberOrEmployeeId: "EXM-601",
      password: "Password123",
      role: ROLES.DEPARTMENT_STAFF,
      department: examinationDepartment._id
    });

    const librarian = await upsertUser({
      name: "Bilal Librarian",
      email: `library@${domain}`,
      rollNumberOrEmployeeId: "LIB-701",
      password: "Password123",
      role: ROLES.DEPARTMENT_STAFF,
      department: libraryDepartment._id
    });

    const itHod = await upsertUser({
      name: "Sara IT HOD",
      email: `hod.it@${domain}`,
      rollNumberOrEmployeeId: "HOD-IT-01",
      password: "Password123",
      role: ROLES.HOD,
      department: itDepartment._id
    });

    await Department.findByIdAndUpdate(itDepartment._id, { hodId: itHod._id });
    const complaints = await Promise.all([
      upsertComplaintByTitle({
        userId: student._id,
        title: "WiFi not working in CS lab",
        description: "The WiFi disconnects continuously in the lab and portal access fails.",
        location: "CS Lab 2",
        department: itDepartment._id,
        category: "Network Issue",
        priority: PRIORITY.HIGH,
        status: COMPLAINT_STATUS.IN_PROGRESS,
        assignedTo: itHod._id,
        updates: [
          {
            status: COMPLAINT_STATUS.PENDING,
            message: "Complaint submitted by student.",
            updatedBy: student._id
          },
          {
            status: COMPLAINT_STATUS.ASSIGNED,
            message: "Complaint assigned to IT Department.",
            updatedBy: admin._id
          },
          {
            status: COMPLAINT_STATUS.IN_PROGRESS,
            message: "IT team is investigating the issue.",
            updatedBy: itHod._id
          }
        ]
      }),
      upsertComplaintByTitle({
        userId: faculty._id,
        title: "AC not working in classroom",
        description: "The AC in classroom B12 has stopped working since yesterday.",
        location: "Block B - Room 12",
        department: maintenanceDepartment._id,
        category: "AC/Fan Issue",
        priority: PRIORITY.MEDIUM,
        status: COMPLAINT_STATUS.RESOLVED,
        assignedTo: maintenanceStaff._id,
        resolvedAt: new Date(),
        updates: [
          {
            status: COMPLAINT_STATUS.PENDING,
            message: "Complaint submitted by faculty.",
            updatedBy: faculty._id
          },
          {
            status: COMPLAINT_STATUS.ASSIGNED,
            message: "Complaint assigned to Maintenance Department.",
            updatedBy: admin._id
          },
          {
            status: COMPLAINT_STATUS.RESOLVED,
            message: "Cooling unit repaired successfully.",
            updatedBy: maintenanceStaff._id
          }
        ]
      }),
      upsertComplaintByTitle({
        userId: student._id,
        title: "Harassment issue near cafeteria",
        description: "A student reported repeated harassment near the cafeteria entrance.",
        location: "Main Cafeteria",
        department: studentAffairs._id,
        category: "Student Issue",
        priority: PRIORITY.HIGH,
        status: COMPLAINT_STATUS.PENDING,
        updates: [
          {
            status: COMPLAINT_STATUS.PENDING,
            message: "Complaint submitted by student.",
            updatedBy: student._id
          }
        ]
      }),
      upsertComplaintByTitle({
        userId: student._id,
        title: "Bus is always late on morning route",
        description: "The university bus arrives late every morning and students miss their first class.",
        location: "Main Gate Bus Stop",
        department: transportDepartment._id,
        category: "Bus Delay",
        priority: PRIORITY.MEDIUM,
        status: COMPLAINT_STATUS.ASSIGNED,
        assignedTo: transportStaff._id,
        updates: [
          {
            status: COMPLAINT_STATUS.PENDING,
            message: "Transport complaint submitted.",
            updatedBy: student._id
          },
          {
            status: COMPLAINT_STATUS.ASSIGNED,
            message: "Assigned to Transport department.",
            updatedBy: admin._id
          }
        ]
      }),
      upsertComplaintByTitle({
        userId: student._id,
        title: "Hostel room water leakage issue",
        description: "There is water leakage in hostel room H-12 and the washroom ceiling is damaged.",
        location: "Girls Hostel Room H-12",
        department: hostelDepartment._id,
        category: "Hostel Room Issue",
        priority: PRIORITY.MEDIUM,
        status: COMPLAINT_STATUS.IN_PROGRESS,
        assignedTo: hostelStaff._id,
        updates: [
          {
            status: COMPLAINT_STATUS.PENDING,
            message: "Hostel complaint submitted.",
            updatedBy: student._id
          },
          {
            status: COMPLAINT_STATUS.ASSIGNED,
            message: "Assigned to Hostel department.",
            updatedBy: admin._id
          },
          {
            status: COMPLAINT_STATUS.IN_PROGRESS,
            message: "Warden is coordinating with maintenance staff.",
            updatedBy: hostelStaff._id
          }
        ]
      }),
      upsertComplaintByTitle({
        userId: student._id,
        title: "Fee voucher not generated on portal",
        description: "My tuition fee voucher is not visible and payment due date is near.",
        location: "Student Portal",
        department: accountsDepartment._id,
        category: "Fee Voucher Issue",
        priority: PRIORITY.MEDIUM,
        status: COMPLAINT_STATUS.ASSIGNED,
        assignedTo: accountsStaff._id,
        updates: [
          {
            status: COMPLAINT_STATUS.PENDING,
            message: "Accounts complaint submitted.",
            updatedBy: student._id
          },
          {
            status: COMPLAINT_STATUS.ASSIGNED,
            message: "Assigned to Accounts department.",
            updatedBy: admin._id
          }
        ]
      }),
      upsertComplaintByTitle({
        userId: faculty._id,
        title: "Result card marks are missing",
        description: "Several students cannot see complete marks on the result card after final exams.",
        location: "Examination Portal",
        department: examinationDepartment._id,
        category: "Result Issue",
        priority: PRIORITY.MEDIUM,
        status: COMPLAINT_STATUS.PENDING,
        assignedTo: examinationStaff._id,
        updates: [
          {
            status: COMPLAINT_STATUS.PENDING,
            message: "Examination complaint submitted.",
            updatedBy: faculty._id
          }
        ]
      }),
      upsertComplaintByTitle({
        userId: student._id,
        title: "Library book issue and fine problem",
        description: "The requested library book is unavailable but the system still shows a fine on my account.",
        location: "Central Library",
        department: libraryDepartment._id,
        category: "Book Issue",
        priority: PRIORITY.LOW,
        status: COMPLAINT_STATUS.ASSIGNED,
        assignedTo: librarian._id,
        updates: [
          {
            status: COMPLAINT_STATUS.PENDING,
            message: "Library complaint submitted.",
            updatedBy: student._id
          },
          {
            status: COMPLAINT_STATUS.ASSIGNED,
            message: "Assigned to Library department.",
            updatedBy: admin._id
          }
        ]
      })
    ]);

    const existingFeedback = await Feedback.findOne({ complaintId: complaints[1]._id });
    if (!existingFeedback) {
      await Feedback.create({
        complaintId: complaints[1]._id,
        userId: faculty._id,
        rating: 4,
        comment: "The team fixed the issue quickly and professionally.",
        sentiment: SENTIMENT.POSITIVE
      });
    }

    console.log("Sample data seeded successfully.");
    process.exit(0);
  } catch (error) {
    console.error("Sample data seeding failed:", error.message);
    process.exit(1);
  }
};

seedSampleData();
