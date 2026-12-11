
import User from "../../src/models/User";

describe("User Model Validation", () => {
  it("should accept a valid user", async () => {
    const user = new User({
      name: "Masoom Raza",
      email: "masoom@example.com",
      passwordHash: "hashed_password_123",
    });

    await expect(user.validate()).resolves.toBeUndefined();
  });

  it("should require name, email and passwordHash", async () => {
    const user = new User({});

    const error = await user.validate().catch((err) => err);

    expect(error).toBeDefined();
    expect(error.errors.name).toBeDefined();
    expect(error.errors.email).toBeDefined();
    expect(error.errors.passwordHash).toBeDefined();
  });

  it("should reject an invalid email", async () => {
    const user = new User({
      name: "Masoom",
      email: "invalid-email",
      passwordHash: "hashed_password_123",
    });

    await expect(user.validate()).rejects.toThrow();
  });

  it("should assign user role by default", () => {
    const user = new User({
      name: "Masoom",
      email: "masoom@example.com",
      passwordHash: "hashed_password_123",
    });

    expect(user.role).toBe("user");
  });

  it("should reject an invalid role", async () => {
    const user = new User({
      name: "Masoom",
      email: "masoom@example.com",
      passwordHash: "hashed_password_123",
      role: "superuser",
    });

    await expect(user.validate()).rejects.toThrow();
  });

  it("should accept admin role", async () => {
    const user = new User({
      name: "Admin",
      email: "admin@example.com",
      passwordHash: "hashed_password_123",
      role: "admin",
    });

    await expect(user.validate()).resolves.toBeUndefined();
  });
});
