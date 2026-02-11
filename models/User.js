const mongoose = require("mongoose")

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    username: { type: String, required: true, trim: true },
    passwordHash: { type: String, required: true },

    // Role-based access control (RBAC)
    role: { type: String, enum: ["user", "admin"], default: "user" },
  },
  { timestamps: true }
)

module.exports = mongoose.model("User", userSchema)