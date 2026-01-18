import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      min: 3,
      max: 20,
    },

    lastName: {
      type: String,
      min: 3,
      max: 20,
    },

    email: {
      type: String,
      unique: true,
      required: true,
    },

    password: {
      type: String,
      required: true,
    },

    role: {
      type: String,
      enum: ["user", "admin"],
    },
  },

  {
    timestamps: true,
  },
);

export default mongoose.model("user", userSchema);
