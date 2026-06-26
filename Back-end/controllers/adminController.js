//req model
const Admin = require("../models/admin");
const { loginSchema } = require("../Validator/authValidator");

//Login
exports.login = async (req, res) => {
    try {
        //1. Validate Data
        const { error, value } = loginSchema.validate(req.body, { abortEarly: false });
        if (error) {
            return res.status(400).json({ messages: error.details.map((x) => x.message) });
        }
        console.log("Validated Data:", value.email, value.password);
        // 2. Check if admin exists
        const email = value.email;
        const admin = await Admin.findByEmail(email);
        if (!admin) {
            return res.status(404).json({ message: "Email or Password invalid" });
        }
        // 3. Check Password
        const isMatch = await admin.comparePassword(value.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Email or Password invalid" });
        }
        // 4. Generate JWT Token
        const token = admin.generateToken();
        // 5. Send Response
        res.status(200).json({ message: "Login Successfully", token });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};