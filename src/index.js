import dotenv from "dotenv";
import app from "./app.js";
import connectDB from "./db/index.js";

dotenv.config({
  path: "./.env",
});

const port = process.env.port || 8000;

connectDB()
  .then(() => {
    app.listen(port, () => {
      console.log(`Server was running on the port http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection error");
    process.exit(1);
  });

console.log("Start of the Backend Project");
