const router = require("express").Router();

// Req Controller
const enrollmentController = require("../controllers/enrollmentController");

// Req Middlewares
const { authMiddleware } = require("../MiddleWares/authMiddleWare");
const { isAdminMiddleware } = require("../MiddleWares/adminMiddleWare");

// Student & Admin
router.post("/", authMiddleware, enrollmentController.enrollStudent);
router.get("/my-enrollments", authMiddleware, enrollmentController.getStudentEnrollments);
router.delete("/:id", authMiddleware, enrollmentController.cancelEnrollment);

// Admin Only
router.get("/", authMiddleware, isAdminMiddleware, enrollmentController.getAllEnrollments);
router.put("/:id", authMiddleware, isAdminMiddleware, enrollmentController.updateEnrollment);

module.exports = router;
