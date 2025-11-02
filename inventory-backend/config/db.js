const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    // mongoose v6+ / Node driver v4+ no longer require or support
    // `useNewUrlParser` and `useUnifiedTopology` options — they are ignored
    // and may produce deprecation warnings. Pass only the connection string
    // (additional options can be added here if needed for other behaviors).
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error("❌ MongoDB connection error:", error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
