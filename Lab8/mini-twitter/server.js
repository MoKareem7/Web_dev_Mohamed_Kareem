/* global process */
import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import courseRoutes from "./server/routes/courseRoutes.js";

const app = express();
const port = Number(process.env.PORT) || 5000;
app.use(express.json());
app.get("/", (_req, res) => res.json({ name: "Course Management API", status: "running", coursesEndpoint: "/api/courses" }));
app.use("/api/courses", courseRoutes);
app.use((err, _req, res, next) => { void next; console.error(err); res.status(err.status || 500).json({ message: err.message || "Something went wrong on the server." }); });

async function startServer() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is missing. Add it to a .env file before starting the API.");
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("Connected to MongoDB");
  app.listen(port, () => console.log(`Course API listening on http://localhost:${port}`));
}

startServer().catch((error) => { console.error(`Unable to start the API: ${error.message}`); process.exit(1); });
