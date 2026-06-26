// Req Dotenv
require("dotenv").config();


// Req Cors
const cors = require("cors");

// Req Express
const express = require("express");

// Req Database Config
const databaseConfig = require("./config/DBconfig");
databaseConfig.connectToDatabase();

// App
const app = express();

// Middleware
app.use(express.json());
app.use(cors({ origin: process.env.CLIENT_ORIGIN }));

// Configuration Server
const PORT = process.env.PORT ?? 3000;

// Routes
app.use("/api/v1/auth", require("./routes/authRoutes"));
app.use("/api/v1/students", require("./routes/studentRoutes"));
app.use("/api/v1/admin", require("./routes/adminRoutes"));
app.use("/api/v1/courses", require("./routes/courseRoutes"));
app.use("/api/v1/enrollments", require("./routes/enrollmentRoutes"));
// Run Server
app.listen(PORT, () => {
    console.log(`Server running on port http://localhost:${PORT}`);
});