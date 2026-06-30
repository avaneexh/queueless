import mongoose from "mongoose";

const counterSchema = new mongoose.Schema(
  {
    business: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Business",
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    code: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ["open", "closed", "break"],
      default: "closed",
    },
    assignedServices: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Service",
      },
    ],
    currentToken: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Token",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

counterSchema.index({ business: 1, code: 1 }, { unique: true });

export const Counter = mongoose.model("Counter", counterSchema);
