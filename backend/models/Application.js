const mongoose = require("mongoose");

const ApplicationSchema = new mongoose.Schema(
  {
    company: {
      type: String,
      required: [true, "Company name is required"],
      trim: true,
    },
    role: {
      type: String,
      required: [true, "Role name is required"],
      trim: true,
    },
    appliedDate: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ["Applied", "OA Passed", "Interview", "Offer", "Rejected"],
      default: "Applied",
    },
    questionsAsked: {
      type: String,
      default: "",
    },
    whatWentWrong: {
      type: String,
      default: "",
    },
    whatToImprove: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Application", ApplicationSchema);