import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

export default dbConnect;

async function dbConnect() {
  if (!MONGODB_URI) {
    throw new Error("Please define the MONGODB_URI environment variable");
  }
  await mongoose.connect(MONGODB_URI);

  if (mongoose.connection.readyState === 1) {
    console.log("MongoDB connected");
  } else {
    console.log("MongoDB not connected");
  }

  return mongoose;
}
