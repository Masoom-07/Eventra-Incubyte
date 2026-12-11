
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { connectDatabase } from "../../src/config/database";

jest.setTimeout(30000);

describe("MongoDB Database Connection", () => {
  let mongoServer: MongoMemoryServer;

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
  }, 30000);

  afterEach(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }, 30000);

  afterAll(async () => {
    if (mongoServer) {
      await mongoServer.stop();
    }
  }, 30000);

  it("should connect successfully to MongoDB", async () => {
    await connectDatabase(mongoServer.getUri());

    expect(mongoose.connection.readyState).toBe(1);
    expect(mongoose.connection.name).toBe("test");
  });

  it("should reject an empty MongoDB connection string", async () => {
    await expect(connectDatabase("")).rejects.toThrow(
      "MongoDB connection string is required"
    );
  });
});
