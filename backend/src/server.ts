
import "dotenv/config";
import http from "node:http";

import app from "./app";
import { connectDatabase } from "./config/database";

export const startServer = async (): Promise<http.Server> => {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri || !mongoUri.trim()) {
    throw new Error("MONGODB_URI is not configured");
  }

  const port = Number(process.env.PORT) || 5000;

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be a valid port between 1 and 65535");
  }

  
  await connectDatabase(mongoUri);

  return new Promise((resolve, reject) => {
    const server = app.listen(port, () => {
      console.log(`EVENTRA server running on port ${port}`);
      resolve(server);
    });

    server.on("error", reject);
  });
};

if (require.main === module) {
  startServer().catch(async (error: Error) => {
    console.error("Server startup failed:", error.message);

    await import("mongoose").then(({ default: mongoose }) =>
      mongoose.disconnect()
    );

    process.exit(1);
  });
}
