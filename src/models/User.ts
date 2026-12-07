
import mongoose, { Schema, Document } from "mongoose";
import bcrypt from "bcryptjs";
import { Buffer } from "node:buffer";

// ==========================================
// USER INTERFACE
// ==========================================

export interface IUser extends Document {
  name: string;
  email?: string;
  phone: string;
  password: string;
  role: "customer" | "admin" | "delivery";
  isActive: boolean;

  comparePassword(password: string): Promise<boolean>;
}

// ==========================================
// USER SCHEMA
// ==========================================

const userSchema = new Schema<IUser>(
  {
    // USER NAME
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: 2,
      maxlength: 100
    },

    // EMAIL
    email: {
      type: String,
      lowercase: true,
      trim: true,
      unique: true,
      sparse: true,
      default: undefined,
      validate: {
        validator: (value: string | undefined) => {
          if (!value) return true;
          return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
        },
        message: "Please enter a valid email address"
      }
    },

    // PHONE NUMBER
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      unique: true,
      trim: true,
      match: [
        /^\+?[0-9]{10,15}$/,
        "Please enter a valid phone number"
      ]
    },

    // PASSWORD
    password: {
      type: String,
      required: [true, "Password is required"],
      select: false,
      minlength: 8,
      validate: {
        validator: (value: string) => {
          return Buffer.byteLength(value, "utf8") <= 72;
        },
        message: "Password cannot exceed 72 bytes"
      }
    },

    // USER ROLE
    role: {
      type: String,
      enum: ["customer", "admin", "delivery"],
      default: "customer",
      required: true
    },

    // ACCOUNT STATUS
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

// ==========================================
// PASSWORD HASHING
// ==========================================

userSchema.pre("save", async function (this: IUser) {
  if (!this.isModified("password")) {
    return;
  }

  // Validate password before hashing
  if (Buffer.byteLength(this.password, "utf8") > 72) {
    throw new Error("Password cannot exceed 72 bytes");
  }

  this.password = await bcrypt.hash(this.password, 12);
});

// ==========================================
// PASSWORD COMPARISON
// ==========================================

userSchema.methods.comparePassword = async function (
  this: IUser,
  candidatePassword: string
): Promise<boolean> {

  if (!this.password || !candidatePassword) {
    return false;
  }

  return bcrypt.compare(
    candidatePassword,
    this.password
  );
};

// ==========================================
// USER MODEL
// ==========================================

const User =
  mongoose.models.User ||
  mongoose.model<IUser>("User", userSchema);

export default User;
