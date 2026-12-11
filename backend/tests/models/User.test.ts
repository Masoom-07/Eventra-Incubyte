
import User from "../../src/models/User";

describe("User Model Validation", () => {
  it("should accept a valid user", () => {
    const user = new User({
      name: "Masoom Raza",
      email: "masoom@example.com",
      passwordHash: "hashed_password_123",
    });

    expect(user.validateSync()).toBeUndefined();
  });

  it("should require name, email and passwordHash", () => {
    const user = new User({});

    const error = user.validateSync();

    expect(error).toBeDefined();
    expect(error?.errors.name).toBeDefined();
    expect(error?.errors.email).toBeDefined();
    expect(error?.errors.passwordHash).toBeDefined();
  });

  it("should reject an invalid email", () => {
    const user = new User({
      name: "Masoom",
      email: "invalid-email",
      passwordHash: "hashed_password_123",
    });

    expect(user.validateSync()).toBeDefined();
  });

  it("should assign user role by default", () => {
    const user = new User({
      name: "Masoom",
      email: "masoom@example.com",
      passwordHash: "hashed_password_123",
    });

    expect(user.role).toBe("user");
  });

  it("should reject an invalid role", () => {
    const user = new User({
      name: "Masoom",
      email: "masoom@example.com",
      passwordHash: "hashed_password_123",
      role: "superuser",
    });

    expect(user.validateSync()).toBeDefined();
  });

  it("should accept admin role", () => {
    const user = new User({
      name: "Admin",
      email: "admin@example.com",
      passwordHash: "hashed_password_123",
      role: "admin",
    });

    expect(user.validateSync()).toBeUndefined();
  });
});
