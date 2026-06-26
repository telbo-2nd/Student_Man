// Req Models
const Enrollment = require("../models/enrollment");
const Course = require("../models/course");
const Student = require("../models/student");

// Req Validators
const { createEnrollmentSchema, updateEnrollmentSchema } = require("../Validator/enrollmentValidator");
const { idParamSchema } = require("../Validator/idValidator");

// 1. Enroll Student
exports.enrollStudent = async function (request, response) {
    try {
        // Validate request body
        const { error, value } = createEnrollmentSchema.validate(request.body, { abortEarly: false });
        if (error) {
            return response.status(400).json({ messages: error.details.map((x) => x.message) });
        }

        // Determine student ID
        let studentId = request.user.id;
        if (request.user.isAdmin && value.student) {
            studentId = value.student;
        }

        // Verify Student exists
        const student = await Student.findById(studentId);
        if (!student) {
            return response.status(404).json({ message: "Student Not Found" });
        }

        // Verify Course exists
        const course = await Course.findById(value.course);
        if (!course) {
            return response.status(404).json({ message: "Course Not Found" });
        }

        // Check for existing enrollment
        const existingEnrollment = await Enrollment.findOne({ student: studentId, course: value.course });
        if (existingEnrollment) {
            return response.status(409).json({ message: "Student is already enrolled in this course" });
        }

        // Create enrollment
        const enrollment = await Enrollment.create({
            student: studentId,
            course: value.course,
            status: value.status || "active",
            grade: value.grade,
        });

        response.status(201).json({ message: "Student enrolled successfully", enrollment });
    } catch (error) {
        console.log(error);
        response.status(500).json({ message: "Internal Server Error" });
    }
};

// 2. Get Student's Own Enrollments
exports.getStudentEnrollments = async function (request, response) {
    try {
        const studentId = request.user.id;
        const enrollments = await Enrollment.find({ student: studentId })
            .populate("course")
            .sort({ createdAt: -1 });

        response.status(200).json({
            message: "Student enrollments retrieved successfully",
            count: enrollments.length,
            enrollments
        });
    } catch (error) {
        console.log(error);
        response.status(500).json({ message: "Internal Server Error" });
    }
};

// 3. Get All Enrollments (Admin Only)
exports.getAllEnrollments = async function (request, response) {
    try {
        // Pagination
        const page = Number(request.query.page) || 1;
        const limit = Number(request.query.limit) || 10;
        const skip = (page - 1) * limit;

        // Filtering
        const filter = {};
        const { student, course, status } = request.query;
        if (student) filter.student = student;
        if (course) filter.course = course;
        if (status) filter.status = status;

        const enrollments = await Enrollment.find(filter)
            .populate("student", "firstName lastName email phone")
            .populate("course", "title code price")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const total = await Enrollment.countDocuments(filter);
        const pages = Math.ceil(total / limit);

        response.status(200).json({
            page,
            limit,
            total,
            pages,
            message: "All enrollments retrieved successfully",
            enrollments
        });
    } catch (error) {
        console.log(error);
        response.status(500).json({ message: "Internal Server Error" });
    }
};

// 4. Update Enrollment (Admin Only)
exports.updateEnrollment = async function (request, response) {
    try {
        // Validate ID Parameter
        const { error: idError, value: idValue } = idParamSchema.validate(request.params, { abortEarly: false });
        if (idError) {
            return response.status(400).json({ messages: idError.details.map((x) => x.message) });
        }

        // Validate Body
        const { error: bodyError, value: bodyValue } = updateEnrollmentSchema.validate(request.body, { abortEarly: false });
        if (bodyError) {
            return response.status(400).json({ messages: bodyError.details.map((x) => x.message) });
        }

        const enrollment = await Enrollment.findByIdAndUpdate(idValue.id, bodyValue, { new: true })
            .populate("student", "firstName lastName email")
            .populate("course", "title code");

        if (!enrollment) {
            return response.status(404).json({ message: "Enrollment Not Found" });
        }

        response.status(200).json({ message: "Enrollment updated successfully", enrollment });
    } catch (error) {
        console.log(error);
        response.status(500).json({ message: "Internal Server Error" });
    }
};

// 5. Cancel/Delete Enrollment
exports.cancelEnrollment = async function (request, response) {
    try {
        // Validate ID Parameter
        const { error: idError, value: idValue } = idParamSchema.validate(request.params, { abortEarly: false });
        if (idError) {
            return response.status(400).json({ messages: idError.details.map((x) => x.message) });
        }

        const enrollment = await Enrollment.findById(idValue.id);
        if (!enrollment) {
            return response.status(404).json({ message: "Enrollment Not Found" });
        }

        // Check Authorization (Only Admin or the student themselves can cancel)
        if (!request.user.isAdmin && enrollment.student.toString() !== request.user.id) {
            return response.status(403).json({ message: "Forbidden: You can only cancel your own enrollments" });
        }

        await Enrollment.findByIdAndDelete(idValue.id);
        response.status(200).json({ message: "Enrollment cancelled successfully" });
    } catch (error) {
        console.log(error);
        response.status(500).json({ message: "Internal Server Error" });
    }
};
