
import "dotenv/config";
import http from "node:http";
import app from "./app";
import { connectDatabase } from "./config/database";

export const startServer = async (): Promise<http.Server> => {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri || !mongoUri.trim()) {
    throw new Error("MONGODB_URI is not configured");
  }

  
  await connectDatabase(mongoUri);

  const port = Number(process.env.PORT) || 5000;

  return new Promise((resolve, reject) => {
    const server = app.listen(port, () => {
      console.log(`EVENTRA server running on port ${port}`);
      resolve(server);
    });

    server.on("error", reject);
  });
};


if (require.main === module) {
  startServer().catch((error: Error) => {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  });
}
