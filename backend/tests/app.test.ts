
import request from "supertest";
import app from "../src/app";

describe("EVENTRA API Health Check", () => {
  it("should return 200 when the API is running", async () => {
    const response = await request(app).get("/api/health");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      status: "success",
      message: "EVENTRA API is running",
    });
  });
});
