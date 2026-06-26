const Student = require("../models/student");
const idValidator = require("../Validator/idValidator");
const studentValidator = require("../Validator/studentValidator");

//update student
exports.updateStudent = async (req, res) => {
    try {
        console.log("Body:", req.body);
        // 1. Validation ID
        const { error:IdError, value:IdValue } = idValidator.idParamSchema.validate(
            {id: req.params.id },
            { abortEarly: false }
        );
        // 2. Handle IdError
        if (IdError)
            return res.status(400).json({ messages: IdError.details.map((x) => x.message) });
        // 3. Check if the user is updating their own profile
        const userId=req.user.id;
        const isAdmin=req.user.isAdmin;
        if(IdValue.id!==userId && !isAdmin){
            return res.status(403).json({ message: "Forbidden: You can only update your own profile" });
        }
        // 4. Validation Update Data
        const { error: updateError, value: updateValue } =studentValidator.updateStudentSchema.validate(
            req.body,
            { abortEarly: false }
        );
        // 5. Handle UpdateError
        if (updateError)
            return res.status(400).json({ messages: updateError.details.map((x) => x.message) });
        // 6. Update Student
        const student = await Student.findByIdAndUpdate(IdValue.id, updateValue, { new: true });
        if (!student)
            return res.status(404).json({ message: "student not found" });
        // 7. Send Response
        res.status(200).json({ message: "student updated successfully", student });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};
//get all student
exports.getAllStudent = async (req, res) => {
    try {
        //pagination
        const page=Number(req.query.page) || 1;
        //limit means how many students we want to show in one page
        const limit=Number(req.query.limit) || 10;
        //skip means how many students we want to skip to show the next page
        const skip=(page-1)*limit;

        //filter
        const query={};

        //search by email
        const email=req.query.email;
        if(email){
            query.email={$regex:email,$options:"i"};
        }

        //search by phone
        const phone=req.query.phone;
        if(phone){
            query.phone={$regex:phone,$options:"i"};
        }

        //send response
        const students = await Student.find(query).select("-password -__v -OTP -resendOTP -resendOTPExpireAt -OTPExpireAt ").sort({ createdAt: -1 }).skip(skip).limit(limit);
        res.status(200).json({ message: "students retrieved successfully", students });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};
//get student by id
exports.getStudentById = async (req, res) => {
    try {
        // 1. Validation ID
        const { error:IdError, value:IdValue } = idValidator.idParamSchema.validate(
            {id: req.params.id },
            { abortEarly: false }
        );
        // 2. Handle IdError
        if (IdError)
            return res.status(400).json({ messages: IdError.details.map((x) => x.message) });
        // 3. Search Student
        const student = await Student.findById(IdValue.id).select("-password -__v -OTP -resendOTP -resendOTPExpireAt -OTPExpireAt ");
        // 4. Handle Student Not Found
        if (!student)
            return res.status(404).json({ message: "student not found" });
        // 5. Send Response
        res.status(200).json({ message: "student retrieved successfully", student });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};