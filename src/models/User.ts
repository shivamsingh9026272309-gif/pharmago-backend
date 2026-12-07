
import mongoose, { Schema, Document } from "mongoose";
import bcrypt from "bcryptjs";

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
    name: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      lowercase: true,
      trim: true,
      unique: true,
      sparse: true
    },

    phone: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },

    password: {
      type: String,
      required: true,
      select: false
    },

    role: {
      type: String,
      enum: ["customer", "admin", "delivery"],
      default: "customer"
    },

    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

// ==========================================
// PASSWORD HASHING
// ==========================================

userSchema.pre("save", async function () {
  if (!this.isModified("password")) {
    return;
  }

  this.password = await bcrypt.hash(this.password, 12);
});

// ==========================================
// PASSWORD COMPARISON
// ==========================================

userSchema.methods.comparePassword = async function (
  password: string
): Promise<boolean> {
  return bcrypt.compare(password, this.password);
};

// ==========================================
// USER MODEL
// ==========================================

const User = mongoose.model<IUser>("User", userSchema);

export default User;
