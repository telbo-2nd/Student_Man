// Req Dotenv
require("dotenv").config();

// Req Mongoose
const mongoose = require("mongoose");
const Admin = require("../models/admin");
// Connect to Database
exports.connectToDatabase = async function () {
    try {
        await mongoose.connect(process.env.CONNECTION_STRING);
        // this is for creating admin if not exist
        // await Admin.create({email:"admin@sms.com", password:"adminsms"}); 
    console.log(`Database connected: ${process.env.CONNECTION_STRING}`);
    } catch (error) {
    console.log(error);
    }
};