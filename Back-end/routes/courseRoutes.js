const router= require("express").Router();
// Req Controller
const courseController = require("../controllers/courseController");

// Req Middleware
const { authMiddleware } = require("../MiddleWares/authMiddleWare");
const { isAdminMiddleware } = require("../MiddleWares/adminMiddleWare");

// Public
router.get("/", courseController.getAllCourse);
router.get("/:id", courseController.getCourseById);

// Admin
router.post(
    "/",
    authMiddleware,
    isAdminMiddleware,
    courseController.createCourse,
    );

    router.put(
    "/:id",
    authMiddleware,
    isAdminMiddleware,
    courseController.updateCourse,
    );

    router.delete(
    "/:id",
    authMiddleware,
    isAdminMiddleware,
    courseController.deleteCourse,
);

// Export Router
module.exports = router;