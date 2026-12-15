import { describe, it, expect, vi } from "vitest";
import request from "supertest";

vi.mock("../src/config/db.js", () => ({
  default: {
    query: vi.fn(),
    connect: vi.fn(),
  },
}));

import db from "../src/config/db.js";
import app from "../src/app.js";

describe("GET /no-health", () => {
  it("returns 200 ok when database is reachable", async () => {
    db.query.mockResolvedValueOnce({ rows: [{ "?column?": 1 }] });

    const res = await request(app).get("/no-health");

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
    expect(db.query).toHaveBeenCalledWith("SELECT 1");
  });

  it("returns 503 error when database query fails", async () => {
    db.query.mockRejectedValueOnce(new Error("connection refused"));

    const res = await request(app).get("/no-health");

    expect(res.status).toBe(503);
    expect(res.body).toEqual({ status: "error" });
  });
});
