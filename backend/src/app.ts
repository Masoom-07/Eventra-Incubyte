
import express from "express";

const app = express();

app.use(express.json());

// Health check will be implemented after the RED test.

export default app;
