import { describe, it, expect, vi } from "vitest";
import request from "supertest";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

vi.mock("../src/config/db.js", () => ({
  default: {
    query: vi.fn(),
    connect: vi.fn(),
  },
}));

import db from "../src/config/db.js";
import app from "../src/app.js";

describe("POST /api/login", () => {
  it("returns 400 when email or password is missing", async () => {
    const res = await request(app)
      .post("/api/login")
      .send({ email: "user@example.com" });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Missing required fields" });
    expect(db.query).not.toHaveBeenCalled();
  });

  it("returns 404 when neither email nor username exists", async () => {
    db.query.mockResolvedValue({ rows: [] });

    const res = await request(app)
      .post("/api/login")
      .send({ email: "nobody@example.com", password: "secret" });

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "Account does not exist" });
    expect(db.query).toHaveBeenCalledTimes(2);
  });

  it("returns 401 when password is incorrect", async () => {
    const passwordHash = await bcrypt.hash("correct-password", 4);
    db.query.mockResolvedValueOnce({
      rows: [{ id: 42, password_hash: passwordHash }],
    });

    const res = await request(app)
      .post("/api/login")
      .send({ email: "user@example.com", password: "wrong-password" });

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: "Invalid password" });
  });

  it("returns 200 and a valid JWT when credentials match", async () => {
    const passwordHash = await bcrypt.hash("correct-password", 4);
    db.query.mockResolvedValueOnce({
      rows: [{ id: 42, password_hash: passwordHash }],
    });

    const res = await request(app)
      .post("/api/login")
      .send({ email: "user@example.com", password: "correct-password" });

    expect(res.status).toBe(200);
    expect(res.body.user).toEqual({ id: 42 });
    expect(typeof res.body.token).toBe("string");

    const decoded = jwt.verify(res.body.token, process.env.JWT_SECRET);
    expect(decoded.sub).toBe(42);
  });
});
