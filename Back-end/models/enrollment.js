// Model & Schema
const { model, Schema } = require("mongoose");

// Schema
const enrollmentSchema = new Schema(
    {
        student: {
            type: Schema.Types.ObjectId,
            ref: "Student",
            required: true,
        },
        course: {
            type: Schema.Types.ObjectId,
            ref: "Course",
            required: true,
        },
        status: {
            type: String,
            enum: ["active", "completed", "cancelled"],
            default: "active",
        },
        grade: {
            type: Number,
            min: 0,
            max: 100,
        },
        enrollmentDate: {
            type: Date,
            default: Date.now,
        },
    },
    { timestamps: true }
);

// Compound index to ensure a student is enrolled in a course only once
enrollmentSchema.index({ student: 1, course: 1 }, { unique: true });

// Export Model
module.exports = model("Enrollment", enrollmentSchema);
