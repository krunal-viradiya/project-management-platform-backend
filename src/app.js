import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

const app = express();

// Basic configurations
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(express.static("public"));

// Cookie parser confirugations

app.use(cookieParser());

// cors configurations

app.use(
	cors({
		origin: process.env.CORS_ORIGIN?.split(",") || "http://localhost:5173",
		credentials: true,
		methods: ["POST", "GET", "PUT", "PATCH", "DELETE", "OPTIONS"],
		allowedHeaders: ["Authorization", "Content-Type"],
	}),
);

// import the routes

import healthCheckRouter from "./routes/healthcheck.route.js";

app.use("/api/v1/healthcheck", healthCheckRouter);

// import register user routes

import authRouter from "./routes/auth.route.js";

app.use("/api/v1/auth", authRouter);

// import login routes

// import loginRoute from "./routes/auth.route.js";

// app.use("api/v1/auth", loginRoute);

// '/' home router path

// Project routes

import projectRouter from "./routes/project.route.js"

app.use("/api/v1/projects", projectRouter)

app.get("/", (req, res) => {
	res.send("Welcome to the Project!");
});

export default app;
