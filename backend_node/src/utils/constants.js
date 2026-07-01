const ROLES = {
  STUDENT: "Student",
  FACULTY: "Faculty",
  STAFF: "Staff",
  ADMIN: "Admin",
  DEPARTMENT_STAFF: "Department Staff",
  HOD: "HOD"
};

const COMPLAINT_STATUS = {
  PENDING: "Pending",
  ASSIGNED: "Assigned",
  IN_PROGRESS: "In Progress",
  RESOLVED: "Resolved",
  CLOSED: "Closed"
};

const PRIORITY = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High"
};

const SENTIMENT = {
  POSITIVE: "positive",
  NEUTRAL: "neutral",
  NEGATIVE: "negative"
};

module.exports = {
  ROLES,
  COMPLAINT_STATUS,
  PRIORITY,
  SENTIMENT
};
