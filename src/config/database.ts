
import mongoose from "mongoose";

const connectDB = async (): Promise<void> => {
  try {
    const mongoURI = process.env.MONGODB_URI;

    // Check MongoDB URI
    if (!mongoURI) {
      throw new Error(
        "MONGODB_URI is missing in environment variables"
      );
    }

    // Connect MongoDB
    await mongoose.connect(mongoURI);

    console.log("================================");
    console.log("PharmaGo MongoDB Connected");
    console.log("Database:", mongoose.connection.name);
    console.log("Host:", mongoose.connection.host);
    console.log("================================");

  } catch (error) {
    console.error("MongoDB connection failed:", error);
    throw error;
  }
};

export default connectDB;
