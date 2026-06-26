// Req Model
const { number } = require("joi");
const Course = require("../models/course");
const { idParamSchema } = require("../Validator/idValidator");
const { createCourseSchema, updateCourseSchema } = require("../Validator/courseValidator");
// Get All
exports.getAllCourse = async function (request, response) {
    try {
        // Pagination
        const page= Number(request.query.page) || 1;
        const limit= Number(request.query.limit) || 10;
        const skip= (page-1)*limit;
        const sort ={ createdAt: -1 }
        // Sort by 
        const sortQuery= request.query.sort;
        console.log(`Sort Query: ${sortQuery}`);
        if(sortQuery){
            sortQuery.split(",").forEach(q=> {
                const [field, order]= q.split(":");
                sort[field]= order.toLowerCase() == "desc" ? -1 : 1;
            });
        }
        console.log(`Sort Object: ${JSON.stringify(sort)}`);

        // Filter
        const filter={};
        const {code, minPrice, maxPrice, durationHour}= request.query;
        if(code){
            filter.code= { $regex: code, $options: "i" };
        }
        if(minPrice|| maxPrice){
            filter.price= {};
            if(minPrice){
                filter.price.$gte= Number(minPrice);
            }
            if(maxPrice){
                filter.price.$lte= Number(maxPrice);
            }
        }
        if(durationHour){
            filter.durationHour= Number(durationHour);
        }

        // fidn all courses
        const courses = await Course.find(filter).sort(sort).skip(skip).limit(limit);
        //total count
        const total = await Course.countDocuments();
        //total pages
        const Pages = Math.ceil(total/limit);
        response.status(200).json({ page, limit ,skip, total, Pages, message: "courses retrieved successfully", courses });

    } catch (error) {
        console.log(error); 
        response.status(500).json({ message: "Internal Server Error" });
    }  
};

// Get By Id
exports.getCourseById = async function (request, response) {
    try {
        // 1. Validation ID
        const { error: IdError, value: IdValue } = idParamSchema.validate(request.params,{ abortEarly: false });
        // 2. Handle IdError
        if (IdError)return response.status(400).json({ messages: IdError.details.map((x) => x.message) });
        // 3. Search Course
        const course = await Course.findById(IdValue.id);
        // 4. Handle Course Not Found
        if (!course)return response.status(404).json({ message: "Course Not Found" });
        // 5. Send Response
        response.status(200).json({ message: "Course retrieved successfully", course });
    } catch (error) {
        console.log(error);
        response.status(500).json({ message: "Internal Server Error" });
    }
    };

    // Create
    exports.createCourse = async function (request, response) {
    try {
        // 1. Validation Data
        const { error, value } = createCourseSchema.validate(request.body, { abortEarly: false });
        // 2. Handle Error
        if (error)return response.status(400).json({ messages: error.details.map((x) => x.message) });
        // 3. Check if code already exists
        const existingCourse = await Course.findByCode(value.code);
        if (existingCourse) {
            return response.status(409).json({ message: "Course code already exists" });
        }
        // 4. Create Course
        const newCourse = await Course.create(value);
        // 5. Send Response
        response.status(201).json({ message: "Course created successfully", newCourse });
    } catch (error) {
        console.log(error);
        response.status(500).json({ message: "Internal Server Error" });
    }
    };

    // Update
    exports.updateCourse = async function (request, response) {
    try {
        // 1. Validation ID
        const { error: IdError, value: IdValue } = idParamSchema.validate(request.params,{ abortEarly: false });
        // 2. Handle IdError
        if (IdError)return response.status(400).json({ messages: IdError.details.map((x) => x.message) });
        // 3. Validation Data
        const { error, value } = updateCourseSchema.validate(request.body, { abortEarly: false });
        // 4. Handle Error
        if (error)return response.status(400).json({ messages: error.details.map((x) => x.message) });
        // 5. Check if course exists
        const course = await Course.findByIdAndUpdate(IdValue.id, value, { new: true });
        if (!course)return response.status(404).json({ message: "Course Not Found" });
        // 6. Send Response
        response.status(200).json({ message: "Course updated successfully", course });
    } catch (error) {
        console.log(error);
        response.status(500).json({ message: "Internal Server Error" });
    }
    };

    // Delete
    exports.deleteCourse = async function (request, response) {
    try {
        // 1. Validation ID
        const { error: IdError, value: IdValue } = idParamSchema.validate(request.params,{ abortEarly: false });
        // 2. Handle IdError
        if (IdError)return response.status(400).json({ messages: IdError.details.map((x) => x.message) });
        // 3. Search Course
        const course = await Course.findById(IdValue.id);
        // 4. Handle Course Not Found
        if (!course)return response.status(404).json({ message: "Course Not Found" });
        // 5. Delete Course
        await Course.findByIdAndDelete(IdValue.id);
        // 6. Send Response
        response.status(200).json({ message: "Course deleted successfully" });
    } catch (error) {
        console.log(error);
        response.status(500).json({ message: "Internal Server Error" });
    }
};
