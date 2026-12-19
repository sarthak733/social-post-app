const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const USERNAME_REGEX = /^[a-zA-Z0-9_.]+$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_COLLATION = { locale: "en", strength: 2 };

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, "Username is required"],
      trim: true,
      minlength: [3, "Username must be at least 3 characters"],
      maxlength: [30, "Username must be at most 30 characters"],
      match: [
        USERNAME_REGEX,
        "Username may only contain letters, numbers, underscores, and dots",
      ],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [EMAIL_REGEX, "Please provide a valid email address"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
      select: false,
    },
  },
  {
    timestamps: true,
    collection: "users",
    toJSON: {
      transform(_doc, ret) {
        delete ret.password;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Case-insensitive unique index so "Sam" and "sam" cannot both exist while preserving casing.
userSchema.index(
  { username: 1 },
  {
    unique: true,
    collation: USERNAME_COLLATION,
    name: "username_ci_unique",
  }
);

userSchema.pre("save", async function hashPassword() {
  if (!this.isModified("password")) {
    return;
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.comparePassword = async function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model("User", userSchema);

module.exports = User;
module.exports.USERNAME_COLLATION = USERNAME_COLLATION;
module.exports.USERNAME_REGEX = USERNAME_REGEX;
module.exports.EMAIL_REGEX = EMAIL_REGEX;
