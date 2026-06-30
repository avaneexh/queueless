import mongoose from "mongoose";

const tokenEventSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      required: true,
      trim: true,
    },
    note: {
      type: String,
      trim: true,
      default: "",
    },
    actorName: {
      type: String,
      trim: true,
      default: "System",
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    _id: false,
  }
);

const tokenSchema = new mongoose.Schema(
  {
    business: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Business",
      required: true,
    },
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Service",
      required: true,
    },
    counter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Counter",
      default: null,
    },
    customerName: {
      type: String,
      required: true,
      trim: true,
    },
    customerPhone: {
      type: String,
      required: true,
      trim: true,
    },
    tokenNumber: {
      type: Number,
      required: true,
    },
    displayCode: {
      type: String,
      required: true,
      trim: true,
    },
    queueDayKey: {
      type: String,
      required: true,
      trim: true,
    },
    priorityType: {
      type: String,
      enum: ["normal", "priority", "senior", "vip"],
      default: "normal",
    },
    status: {
      type: String,
      enum: ["waiting", "recalled", "serving", "held", "skipped", "completed", "cancelled"],
      default: "waiting",
    },
    joinedVia: {
      type: String,
      enum: ["web", "qr", "staff"],
      default: "web",
    },
    lastAlertType: {
      type: String,
      trim: true,
      default: "",
    },
    lastCalledAt: {
      type: Date,
      default: null,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    history: {
      type: [tokenEventSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

tokenSchema.index({ business: 1, service: 1, queueDayKey: 1, tokenNumber: 1 }, { unique: true });
tokenSchema.index({ business: 1, customerPhone: 1, createdAt: -1 });

export const Token = mongoose.model("Token", tokenSchema);

