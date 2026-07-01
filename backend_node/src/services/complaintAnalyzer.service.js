const Department = require("../models/Department");
const { PRIORITY } = require("../utils/constants");

const rules = [
  {
    departmentName: "IT Department",
    category: "Network Issue",
    priority: PRIORITY.MEDIUM,
    keywords: [
      "wifi",
      "wi-fi",
      "internet",
      "network",
      "router",
      "lan",
      "ethernet",
      "ip address",
      "dns",
      "vpn",
      "slow internet",
      "no internet",
      "internet not working",
      "wifi not working",
      "network issue",
      "connection problem",
      "disconnected",
      "packet loss"
    ]
  },
  {
    departmentName: "IT Department",
    category: "System Issue",
    priority: PRIORITY.MEDIUM,
    keywords: [
      "portal",
      "login",
      "server",
      "website",
      "system",
      "software",
      "hardware",
      "computer",
      "pc",
      "desktop",
      "laptop",
      "monitor",
      "screen",
      "keyboard",
      "mouse",
      "printer",
      "scanner",
      "projector",
      "lab pc",
      "computer lab",
      "pc not working",
      "computer not working",
      "laptop not working",
      "system not working",
      "machine not working",
      "computer hang",
      "system hang",
      "pc hang",
      "blue screen",
      "boot",
      "restart",
      "shutdown",
      "virus",
      "antivirus",
      "app crash",
      "application crash",
      "install software",
      "lms",
      "erp",
      "dashboard",
      "account locked",
      "password reset",
      "forgot password",
      "email issue",
      "id card portal"
    ]
  },
  {
    departmentName: "Maintenance Department",
    category: "AC/Fan Issue",
    priority: PRIORITY.MEDIUM,
    keywords: [
      "ac",
      "a/c",
      "fan",
      "cooling",
      "air conditioner",
      "ventilation",
      "room hot",
      "classroom hot",
      "ac not working",
      "fan not working",
      "no cooling"
    ]
  },
  {
    departmentName: "Maintenance Department",
    category: "Furniture Issue",
    priority: PRIORITY.LOW,
    keywords: [
      "chair",
      "desk",
      "table",
      "bench",
      "furniture",
      "door",
      "window",
      "whiteboard",
      "notice board",
      "broken chair",
      "broken desk",
      "broken table",
      "broken door",
      "broken window",
      "damaged furniture"
    ]
  },
  {
    departmentName: "Maintenance Department",
    category: "Electrical Issue",
    priority: PRIORITY.MEDIUM,
    keywords: [
      "light",
      "tube light",
      "bulb",
      "electricity",
      "electric",
      "power",
      "power socket",
      "socket",
      "switch",
      "switch board",
      "wiring",
      "short circuit",
      "no power",
      "power outage",
      "electric shock"
    ]
  },
  {
    departmentName: "Maintenance Department",
    category: "Cleanliness Issue",
    priority: PRIORITY.LOW,
    keywords: [
      "washroom",
      "toilet",
      "cleanliness",
      "dirty",
      "dirty classroom",
      "garbage",
      "dustbin",
      "trash",
      "smell",
      "leakage",
      "water leak",
      "water leakage",
      "tap",
      "sink",
      "drain",
      "seepage",
      "water issue"
    ]
  },
  {
    departmentName: "Student Affairs",
    category: "Student Issue",
    priority: PRIORITY.HIGH,
    keywords: [
      "harassment",
      "bullying",
      "ragging",
      "discipline",
      "student issue",
      "abuse",
      "violence",
      "misconduct",
      "fight",
      "threat",
      "complaint against student",
      "student card",
      "id card",
      "admission",
      "enrollment",
      "attendance issue",
      "teacher behavior",
      "faculty behavior",
      "course registration"
    ]
  },
  {
    departmentName: "Transport",
    category: "Bus Issue",
    priority: PRIORITY.MEDIUM,
    keywords: [
      "bus",
      "transport",
      "route",
      "driver",
      "shuttle",
      "pickup",
      "pick up",
      "drop off",
      "drop",
      "van",
      "bus stop",
      "bus card",
      "bus pass",
      "route change",
      "transport fee",
      "bus seat",
      "bus full"
    ]
  },
  {
    departmentName: "Transport",
    category: "Bus Delay",
    priority: PRIORITY.MEDIUM,
    keywords: [
      "bus late",
      "late bus",
      "delay bus",
      "delayed bus",
      "transport late",
      "bus timing",
      "bus schedule",
      "missed bus",
      "bus not arrived",
      "bus did not come"
    ]
  },
  {
    departmentName: "Hostel",
    category: "Hostel Room Issue",
    priority: PRIORITY.MEDIUM,
    keywords: [
      "hostel",
      "hostel room",
      "room allotment",
      "roommate",
      "room mate",
      "hostel bed",
      "hostel washroom",
      "hostel issue",
      "hostel room issue",
      "room change",
      "hostel leakage",
      "hostel maintenance"
    ]
  },
  {
    departmentName: "Hostel",
    category: "Hostel Facility Issue",
    priority: PRIORITY.MEDIUM,
    keywords: [
      "mess",
      "hostel mess",
      "hostel food",
      "warden",
      "hostel electricity",
      "hostel water",
      "hostel wifi",
      "hostel gate",
      "hostel security",
      "laundry",
      "hostel fee"
    ]
  },
  {
    departmentName: "Accounts",
    category: "Fee Voucher Issue",
    priority: PRIORITY.MEDIUM,
    keywords: [
      "fee",
      "fee voucher",
      "voucher",
      "challan",
      "fee slip",
      "tuition fee",
      "dues",
      "semester fee",
      "fee not showing",
      "voucher not generated",
      "wrong fee",
      "fee deadline"
    ]
  },
  {
    departmentName: "Accounts",
    category: "Payment Issue",
    priority: PRIORITY.MEDIUM,
    keywords: [
      "payment",
      "refund",
      "scholarship",
      "fine",
      "billing",
      "receipt",
      "paid fee",
      "bank payment",
      "payment not updated",
      "installment",
      "ledger",
      "account office"
    ]
  },
  {
    departmentName: "Examination",
    category: "Result Issue",
    priority: PRIORITY.MEDIUM,
    keywords: [
      "result card",
      "result",
      "marks",
      "marksheet",
      "grade",
      "gpa",
      "cgpa",
      "transcript",
      "wrong marks",
      "missing marks",
      "rechecking",
      "paper checking"
    ]
  },
  {
    departmentName: "Examination",
    category: "Exam Schedule Issue",
    priority: PRIORITY.MEDIUM,
    keywords: [
      "exam",
      "date sheet",
      "datesheet",
      "exam schedule",
      "paper timing",
      "admit card",
      "seat plan",
      "exam clash",
      "paper clash",
      "exam form",
      "final exam",
      "midterm",
      "quiz schedule"
    ]
  },
  {
    departmentName: "Library",
    category: "Book Issue",
    priority: PRIORITY.LOW,
    keywords: [
      "book",
      "book issue",
      "library book",
      "book not available",
      "book missing",
      "borrow book",
      "return book",
      "renew book",
      "book fine",
      "library catalog"
    ]
  },
  {
    departmentName: "Library",
    category: "Library Access Issue",
    priority: PRIORITY.LOW,
    keywords: [
      "library",
      "library card",
      "library access",
      "reading room",
      "library fine",
      "silent area",
      "catalog",
      "library timing",
      "library seat",
      "study room"
    ]
  }
];

const highPriorityKeywords = [
  "server down",
  "all students",
  "emergency",
  "unsafe",
  "urgent",
  "harassment",
  "violence",
  "fire",
  "security threat",
  "bus accident"
];

const analyzeComplaint = async ({ title, description, manualCategory }) => {
  const text = `${title} ${description}`.toLowerCase();
  let matchedRule = null;

  for (const rule of rules) {
    if (rule.keywords.some((keyword) => text.includes(keyword))) {
      matchedRule = rule;
      break;
    }
  }

  const department = matchedRule
    ? await Department.findOne({ name: matchedRule.departmentName })
    : null;

  const priority = highPriorityKeywords.some((keyword) => text.includes(keyword))
    ? PRIORITY.HIGH
    : matchedRule?.priority || PRIORITY.MEDIUM;

  return {
    department,
    category: manualCategory || matchedRule?.category || "General",
    priority
  };
};

module.exports = {
  analyzeComplaint
};
