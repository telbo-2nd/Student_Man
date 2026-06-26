// Model & Schema
const { model, Schema } = require("mongoose");

// Req Bcrypt
const bcrypt = require("bcrypt");

//req Jwt Service
const jwtService = require("../Services/JWTservice");

// Req Dotenv
require("dotenv").config();

// Schema
const adminSchema = new Schema(
    {

        email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
        index: true,
        // @gm12ic1.asldkmklas
        match: [/^\S+@\S+\.\S+$/, "Invalid Email"],
        },

        password: {
        type: String,
        required: true,
        trim: true,
        minlength: 6,
        },

    },{ timestamps: true }
);

    // Hook - Pre Save (Hash Password)
    adminSchema.pre("save", async function () {
    if (!this.isModified("password")) return;
    this.password = await bcrypt.hash(this.password, 10);
    });

    // Static Method - Find By Email
    adminSchema.statics.findByEmail = function (email) {
    return this.findOne({ email });
    };

    //compare password
    adminSchema.methods.comparePassword = function (password) {
    return bcrypt.compare(password, this.password);
    };

    //extra function - generate token
    adminSchema.methods.generateToken = function () {
        return jwtService.generateToken({ id: this._id, isAdmin: true });
    };

module.exports = model("Admin", adminSchema);