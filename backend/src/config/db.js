const mongoose = require("mongoose");

const connectDb = async () => {
    try {
       await mongoose.connect(process.env.MONGODB_URI,{
        useNewUrlparser:true,
        useUnifiedTopology:true,
       });
       console.log("MongoDB Connected");
    } catch (error) {
         console.error("MongoDB connection failed:", error.message);
    process.exit(1); 
    }
};
module.exports = connectDb;