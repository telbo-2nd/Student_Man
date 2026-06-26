// Req Models
const  Student  = require("../models/student");

// Req Validators
const authValidator = require("../Validator/authValidator");

// Req Services
const jwtService = require("../Services/JWTservice");
const otpService = require("../Services/otpService");
const mailService = require("../Services/mailService");


// Register
exports.register = async function (request, response) {
    try {

        // 1. Validation Data
        const { error, value } = authValidator.registerSchema.validate(
        request.body,
        { abortEarly: false }
        );

        // 2. Handle Error
        if (error)
        return response
            .status(400)
            .json({ messages: error.details.map((x) => x.message) });

        // 3. Handle Email
        const student = await Student.findByEmail(value.email);
        if (student)
        return response
            .status(409)
            .json({ message: "Email Already Exists" });

        // 4. Create New Student
        const newStudent = new Student(value);

        // 5. Generate OTP
        const OTP = otpService.generateOTP();

        // 6. Send OTP
        await mailService.sendOTP(value.email, OTP);

        // 7. Save and Update OTP
        newStudent.OTP = OTP;
        newStudent.OTPExpireAt = Date.now() + 1000 * 60 * 15; // 15 minutes

        await newStudent.save();

        // 8. Send Response
        response
        .status(201)
        .json({ message: "Register Successfully and OTP Sent" });

    } catch (error) {
        console.log(error);
        response.status(500).json({ message: "Internal Server Error" });
    }
};

// Verify OTP
exports.verifyOTP = async function (request, response) {
    try {
        // 1. Validation Data
        const { error, value } = authValidator.verifyOTPSchema.validate(
            request.body,
            { abortEarly: false }
        );
        // 2. Handle Error
        if (error)
        return response.status(400).json({ messages: error.details.map((x) => x.message) });
    const { email, OTP } = value;
    // 3. Handle Email
    const student = await Student.findByEmail(email);
    if (!student)
        return response.status(404).json({ message: "Email Not Found" });
        // 4. Handle OTP
        if (student.OTP !== OTP)
        return response.status(400).json({ message: "Invalid OTP" });
    // 5. Handle Expire At
        if (student.OTPExpireAt < Date.now())
        return response.status(400).json({ message: "OTP Expired" , email: student.email});
        // 6. Update Student
        student.isVerified = true;
        student.OTP = null;
        student.OTPExpireAt = null;
        await student.save();
        // 7. Generate JWT
        const token = jwtService.generateToken({ id: student._id, email: email });
        // 8. Send Response
        response.status(200).json({ message: "Verified Successfully", token });
    } catch (error) {
        console.log(error);
        response.status(500).json({ message: "Internal Server Error" });
    }
};

// Resend OTP
exports.resendOTP = async function (request, response) {
    try {
        // 1. Validation Data
        const { error, value } = authValidator.resendOTPSchema.validate(
            request.body,
            { abortEarly: false }
        );
        // 2. Handle Error
        if (error)
        return response.status(400).json({ messages: error.details.map((x) => x.message) });
        const { email } = value;
        // 3. Handle Email
        const student = await Student.findByEmail(email);
        if (!student)
            return response.status(404).json({ message: "Email Not Found" });
        // 4. Handle Verified
        if (student.isVerified)
            return response.status(400).json({ message: "Email Already Verified" });
        // 5. Generate OTP
        const OTP = otpService.generateOTP();
        // 6. Send OTP
        await mailService.sendOTP(email, OTP);
        // 7. Update Student
        student.OTP = OTP;
        student.OTPExpireAt = Date.now() + 1000 * 60 * 15; // 15 minutes
        await student.save();
        // 8. Send Response
        response.status(200).json({ message: "OTP Resent Successfully" });

        } catch (error) {
            console.log(error);
            response.status(500).json({ message: "Internal Server Error" });
        }
};

// Login
exports.login = async function (request, response) {
    try {
        // 1. Validation Data
        const { error, value } = authValidator.loginSchema.validate(
            request.body,
            { abortEarly: false }
        );
        // 2. Handle Error
        if (error)
        return response.status(400).json({ messages: error.details.map((x) => x.message) });
        const { email, password } = value;
        // 3. Handle Email
        const student = await Student.findByEmail(email);
        if (!student)
            return response.status(404).json({ message: "Email or Password invalid" });
        // 4. Handle Verified
        if (!student.isVerified)
            return response.status(403).json({ message: "verify your email first" });
        // 5. Handle Password
        const isMatch = await student.comparePassword(password);
        if (!isMatch)
            return response.status(400).json({ message: "Invalid Password or Email" });
        // 6. Generate JWT
        const token = jwtService.generateToken({ id: student._id, email: student.email });
        // 7. Send Response
        response.status(200).json({ message: "Login Successfully", token });    
        
    } catch (error) {
        console.log(error);
        response.status(500).json({ message: "Internal Server Error" });
    }
};

// Forgot Password
exports.forgotpassword = async function (request, response) {
    try {
        // 1. Validation Data
        const { error, value } = authValidator.forgotPasswordSchema.validate(
            request.body,
            { abortEarly: false }
        );
        // 2. Handle Error
        if (error)
        return response.status(400).json({ messages: error.details.map((x) => x.message) });
        // 3. Handle Email
        const { email } = value;
        const student = await Student.findByEmail(email);
        // 4. Handle Email Not Found
        if (!student)
            return response.status(404).json({ message: "Email Not Found" });
        // 5. Handle Verified
        if (!student.isVerified)
            return response.status(403).json({ message: "verify your email first" });
        // 6. Generate OTP
        const OTP = otpService.generateOTP();
        // 7. Send OTP
        await mailService.sendOTP(email, OTP, "Password Reset OTP");
        // 8. Update Student
        student.resendOTP = OTP;
        student.resendOTPExpireAt = Date.now() + 1000 * 60 * 5; // 5 minutes
        // 9. Save Student
        await student.save();
        // 10. Send Response
        response.status(200).json({ message: "OTP Sent Successfully" });
    } catch (error) {
        console.log(error);
        response.status(500).json({ message: "Internal Server Error" });
    }
};

// Reset Password
exports.resetPassword = async function (request, response) {
    try {
        // 1. Validation Data
        const { error, value } = authValidator.resetPasswordSchema.validate(
            request.body,
            { abortEarly: false }
        );
        // 2. Handle Error
        if (error)
        return response.status(400).json({ messages: error.details.map((x) => x.message) });
        const { email, OTP, newPassword } = value;
        // 3. Handle Email
        const student = await Student.findByEmail(email);
        if (!student)
            return response.status(404).json({ message: "Email Not Found" });
        // 4. Handle Verified
        if (!student.isVerified)
            return response.status(403).json({ message: "verify your email first" });
        // 5. Handle OTP
        if (student.resendOTP !== OTP)
            return response.status(400).json({ message: "Invalid OTP" });
        // 6. Handle Expire At
        if (student.resendOTPExpireAt < Date.now())
            return response.status(400).json({ message: "OTP Expired" });
        // 7. Handle Password
        student.password = newPassword;
        student.resendOTP = null;
        student.resendOTPExpireAt = null;
        // 8. Save Student
        await student.save();
        // 9. Send Response
        response.status(200).json({ message: "Password Reset Successfully" });
    } catch (error) {
        console.log(error);
        response.status(500).json({ message: "Internal Server Error" });
    }
};

// Logout
exports.logout = async function (request, response) {
    try {
        // Stateless JWT logout - advise client to delete local token
        response.status(200).json({ message: "Logged out successfully" });
    } catch (error) {
        console.log(error);
        response.status(500).json({ message: "Internal Server Error" });
    }
};

// Get Me
exports.getMe = async function (request, response) {
    try {
        // 1. Get User
        const studentId = request.user.id;
        // 2. Find User
        const student = await Student.findById(studentId).select("-password");
        // 3. Handle User Not Found
        if (!student) 
            return response.status(404).json({ message: "User Not Found" });
        // 4. Send Response
        response.status(200).json({ message: "Get Me Successfully", user: student });
    } catch (error) {
        console.log(error);
        response.status(500).json({ message: "Internal Server Error" });
    }
};
