const dotenv = require("dotenv");
dotenv.config();

const connectDB = require("../config/db");
const User = require("../models/User");

const OLD_DOMAIN = "university.edu";
const NEW_DOMAIN = (process.env.ALLOWED_EMAIL_DOMAIN || "iqra.edu.pk").toLowerCase();

const migrateUserEmails = async () => {
  try {
    await connectDB();

    const regex = new RegExp(`@${OLD_DOMAIN.replace(".", "\\.")}$`, "i");
    const users = await User.find({ email: { $regex: regex } }).select("email");

    if (!users.length) {
      console.log(`No users found with @${OLD_DOMAIN} emails.`);
      process.exit(0);
    }

    let updated = 0;
    let skipped = 0;

    for (const user of users) {
      const newEmail = user.email.replace(regex, `@${NEW_DOMAIN}`);
      const duplicate = await User.findOne({
        _id: { $ne: user._id },
        email: newEmail
      }).select("_id");

      if (duplicate) {
        skipped += 1;
        console.log(`Skipped ${user.email} because ${newEmail} already exists.`);
        continue;
      }

      user.email = newEmail;
      await user.save();
      updated += 1;
      console.log(`Updated ${user.email.replace(`@${NEW_DOMAIN}`, `@${OLD_DOMAIN}`)} -> ${newEmail}`);
    }

    console.log(`Email migration completed. Updated: ${updated}, Skipped: ${skipped}`);
    process.exit(0);
  } catch (error) {
    console.error("User email migration failed:", error.message);
    process.exit(1);
  }
};

migrateUserEmails();
