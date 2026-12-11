import mongoose from "mongoose";
import app from "../src/app";
import { connectDatabase } from "../src/config/database";
import { startServer } from "../src/server";

jest.mock("../src/config/database", () => ({
  connectDatabase: jest.fn(),
}));

describe("Server Startup", () => {
  const originalMongoUri = process.env.MONGODB_URI;
  const originalPort = process.env.PORT;

  afterEach(async () => {
    delete process.env.MONGODB_URI;
    delete process.env.PORT;

    if (originalMongoUri !== undefined) {
      process.env.MONGODB_URI = originalMongoUri;
    }

    if (originalPort !== undefined) {
      process.env.PORT = originalPort;
    }

    jest.clearAllMocks();
  });

  it("should not start without MongoDB URI", async () => {
    delete process.env.MONGODB_URI;

    await expect(startServer()).rejects.toThrow(
      "MONGODB_URI is not configured",
    );

    expect(connectDatabase).not.toHaveBeenCalled();
  });

  it("should connect to database before starting server", async () => {
    process.env.MONGODB_URI = "mongodb://localhost:27017/eventra-test";
    process.env.PORT = "0";

    (connectDatabase as jest.Mock).mockResolvedValue(undefined);

    const server = await startServer();

    expect(connectDatabase).toHaveBeenCalledWith(
      "mongodb://localhost:27017/eventra-test",
    );

    expect(server.listening).toBe(true);

    await new Promise<void>((resolve, reject) => {
      server.close((error: Error | undefined) => {
        if (error) reject(error);
        else resolve();
      });
    });
  });

  it("should not start server if database connection fails", async () => {
    process.env.MONGODB_URI = "mongodb://localhost:27017/eventra-test";

    (connectDatabase as jest.Mock).mockRejectedValue(
      new Error("Database connection failed"),
    );

    await expect(startServer()).rejects.toThrow("Database connection failed");
  });
});
