import { describe, it, expect, vi } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";

vi.mock("../src/config/db.js", () => ({
  default: {
    query: vi.fn(),
    connect: vi.fn(),
  },
}));

import app from "../src/app.js";

describe("Auth middleware & requireAuth guard", () => {
  it("returns 401 when Authorization header is missing", async () => {
    const res = await request(app)
      .post("/api/create")
      .send({ title: "Bike" });

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: "Login required" });
  });

  it("returns 401 when JWT is invalid or tampered", async () => {
    const res = await request(app)
      .patch("/api/changepassword")
      .set("Authorization", "Bearer invalid.jwt.token")
      .send({});

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: "Login required" });
  });

  it("allows request through requireAuth when JWT is valid", async () => {
    const token = jwt.sign({ sub: 12 }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });

    const res = await request(app)
      .patch("/api/changepassword")
      .set("Authorization", `Bearer ${token}`)
      .send({});

    // Reaches authService.changePassword validation instead of 401
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Missing required fields" });
  });
});
