import mongoose from "mongoose";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

// Validate MONGODB_URI
if (!process.env.MONGODB_URI) {
  console.error("❌ ERROR: MONGODB_URI environment variable is not set!");
  console.error("Please set MONGODB_URI in your .env file.");
  console.error("Example: MONGODB_URI=mongodb://localhost:27017/storymaths");
  console.error(
    "Or for MongoDB Atlas: MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/storymaths"
  );
  process.exit(1);
}

const MONGODB_URI = process.env.MONGODB_URI;

// MongoDB connection options
const options = {
  maxPoolSize: 10,
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000,
};

// Connection state
let isConnected = false;

/**
 * Connect to MongoDB
 * @returns {Promise<void>}
 */
export async function connectDB() {
  if (isConnected) {
    console.log("📦 Using existing MongoDB connection");
    return;
  }

  try {
    console.log("🔌 Connecting to MongoDB...");

    const conn = await mongoose.connect(MONGODB_URI, options);

    isConnected = true;

    console.log(`✅ MongoDB connected successfully!`);
    console.log(`📍 Database: ${conn.connection.name}`);
    console.log(`🌐 Host: ${conn.connection.host}`);

    // Handle connection events
    mongoose.connection.on("error", (err) => {
      console.error("❌ MongoDB connection error:", err);
      isConnected = false;
    });

    mongoose.connection.on("disconnected", () => {
      console.warn("⚠️  MongoDB disconnected");
      isConnected = false;
    });

    mongoose.connection.on("reconnected", () => {
      console.log("🔄 MongoDB reconnected");
      isConnected = true;
    });
  } catch (error) {
    console.error("❌ MongoDB connection failed:", error.message);

    // Provide helpful error messages
    if (error.message.includes("ECONNREFUSED")) {
      console.error("\n💡 Tips:");
      console.error(
        "  - Make sure MongoDB is running locally (if using localhost)"
      );
      console.error("  - For local MongoDB, run: mongod");
      console.error("  - Or use MongoDB Atlas and update MONGODB_URI in .env");
    } else if (error.message.includes("authentication failed")) {
      console.error("\n💡 Tips:");
      console.error("  - Check your MongoDB username and password");
      console.error("  - Ensure the database user has proper permissions");
    } else if (error.message.includes("getaddrinfo")) {
      console.error("\n💡 Tips:");
      console.error("  - Check your MONGODB_URI format");
      console.error(
        "  - Ensure you have internet connection (if using MongoDB Atlas)"
      );
    }

    process.exit(1);
  }
}

/**
 * Disconnect from MongoDB
 * @returns {Promise<void>}
 */
export async function disconnectDB() {
  if (!isConnected) {
    return;
  }

  try {
    await mongoose.disconnect();
    isConnected = false;
    console.log("👋 MongoDB disconnected");
  } catch (error) {
    console.error("❌ Error disconnecting from MongoDB:", error);
    throw error;
  }
}

/**
 * Get connection status
 * @returns {boolean}
 */
export function isDBConnected() {
  return isConnected && mongoose.connection.readyState === 1;
}

// Handle application termination
process.on("SIGINT", async () => {
  await disconnectDB();
  process.exit(0);
});

process.on("SIGTERM", async () => {
  await disconnectDB();
  process.exit(0);
});

export default { connectDB, disconnectDB, isDBConnected };
