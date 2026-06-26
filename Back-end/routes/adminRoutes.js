//req routes
const router = require("express").Router();

//req controller
const adminController = require("../controllers/adminController");

//Login
router.post("/login", adminController.login);

//{ TODO }: Add more routes for admin functionalities like managing students, etc.
// For example: Create other Admins , Delete Admins, delete students ...etc\

//export
module.exports = router;
