// Model & Schema
const { model, Schema } = require("mongoose");

// Schema
const courseSchema = new Schema(
    {
        title: {
        type: String,
        required: true,
        maxlength: 120,
        trim: true,
        },

        code: {
        type: String,
        required: true,
        unique: true,
        index: true,
        },

        description: {
        type: String,
        required: true,
        maxlength: 2000,
        },

        durationHour: {
        type: Number,
        enum: [3, 4, 5],
        default: 3,
        },

        price: {
        type: Number,
        required: true,
        },

        isPublished: {
        type: Boolean,
        default: true,
        },
    },
    { timestamps: true }
);

//find course by code method
courseSchema.statics.findByCode = function (code) {
    return this.findOne({ code });
};

// Export Model
module.exports = model("Course", courseSchema);