import { describe, it, expect, vi } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";

vi.mock("../src/config/db.js", () => ({
  default: {
    query: vi.fn(),
    connect: vi.fn(),
  },
}));

import db from "../src/config/db.js";
import app from "../src/app.js";

function createMockClient() {
  return {
    query: vi.fn(),
    release: vi.fn(),
  };
}

describe("POST /api/register", () => {
  it("returns 400 when passwords do not match without opening a DB transaction", async () => {
    const res = await request(app).post("/api/register").send({
      name: "Alice",
      username: "alice",
      email: "alice@example.com",
      password: "password123",
      repeatPassword: "different123",
    });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "Passwords do not match" });
    expect(db.connect).not.toHaveBeenCalled();
  });

  it("rolls back transaction and returns 409 when email already exists", async () => {
    const client = createMockClient();
    client.query
      .mockResolvedValueOnce({}) // BEGIN
      .mockResolvedValueOnce({ rows: [{ id: 1 }] }) // SELECT existing
      .mockResolvedValueOnce({}); // ROLLBACK
    db.connect.mockResolvedValue(client);

    const res = await request(app).post("/api/register").send({
      name: "Alice",
      username: "alice",
      email: "alice@example.com",
      password: "password123",
      repeatPassword: "password123",
    });

    expect(res.status).toBe(409);
    expect(res.body).toEqual({ error: "Email already registered" });

    const sqlCalls = client.query.mock.calls.map(([sql]) => sql);
    expect(sqlCalls).toContain("BEGIN");
    expect(sqlCalls).toContain("ROLLBACK");
    expect(sqlCalls).not.toContain("COMMIT");
    expect(client.release).toHaveBeenCalledTimes(1);
  });

  it("commits transaction, releases client, and returns 201 with JWT on success", async () => {
    const client = createMockClient();
    client.query
      .mockResolvedValueOnce({}) // BEGIN
      .mockResolvedValueOnce({ rows: [] }) // SELECT existing
      .mockResolvedValueOnce({ rows: [{ id: 99 }] }) // INSERT users
      .mockResolvedValueOnce({}) // INSERT user_data
      .mockResolvedValueOnce({}); // COMMIT
    db.connect.mockResolvedValue(client);

    const res = await request(app).post("/api/register").send({
      name: "Alice",
      username: "alice",
      email: "alice@example.com",
      password: "password123",
      repeatPassword: "password123",
      region: "Delhi",
    });

    expect(res.status).toBe(201);
    expect(res.body.user).toEqual({ id: 99 });

    const decoded = jwt.verify(res.body.token, process.env.JWT_SECRET);
    expect(decoded.sub).toBe(99);

    const sqlCalls = client.query.mock.calls.map(([sql]) => sql);
    expect(sqlCalls[0]).toBe("BEGIN");
    expect(sqlCalls).toContain("COMMIT");
    expect(sqlCalls).not.toContain("ROLLBACK");
    expect(client.release).toHaveBeenCalledTimes(1);
  });
});
