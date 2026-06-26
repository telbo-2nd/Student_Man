// Req Router
const router = require("express").Router();

// Req Middlewares
const { isAdminMiddleware } = require("../MiddleWares/adminMiddleWare");
const {authMiddleware} = require("../MiddleWares/authMiddleWare");

// Req Controller
const studentController = require("../controllers/studentController");

// Req Middlewares
router.get("/", authMiddleware, isAdminMiddleware, studentController.getAllStudent);      // For Admin
router.get("/:id", authMiddleware, isAdminMiddleware, studentController.getStudentById);  // For Admin

router.put("/:id", authMiddleware, studentController.updateStudent);   // For Student

// Export Router
module.exports = router;