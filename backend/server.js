require("dotenv").config();

const app = require("./src/app");
const connectDB = require("./src/Database/db");

// Start server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB(); // Connect to the database

  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
};

startServer();