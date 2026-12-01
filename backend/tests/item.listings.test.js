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

describe("POST /api/listings", () => {
  it("excludes logged-in user items and applies all filters with ordered SQL params", async () => {
    const mockItems = [{ id: 10, title: "Desk Lamp", price: 300 }];
    db.query.mockResolvedValueOnce({ rows: mockItems });

    const token = jwt.sign({ sub: 7 }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });

    const res = await request(app)
      .post("/api/listings")
      .set("Authorization", `Bearer ${token}`)
      .send({
        location: "Mumbai",
        minP: 100,
        maxP: 500,
        categories: [1, 2],
      });

    expect(res.status).toBe(200);
    expect(res.body).toEqual(mockItems);
    expect(db.query).toHaveBeenCalledWith(
      "SELECT * FROM items WHERE seller_id != $1 AND location = $2 AND price >= $3 AND price <= $4 AND category_id = ANY($5);",
      [7, "Mumbai", 100, 500, [1, 2]]
    );
  });

  it("queries all items without a WHERE clause for anonymous requests with no filters", async () => {
    const mockItems = [{ id: 1, title: "Chair" }];
    db.query.mockResolvedValueOnce({ rows: mockItems });

    const res = await request(app).post("/api/listings").send({});

    expect(res.status).toBe(200);
    expect(res.body).toEqual(mockItems);
    expect(db.query).toHaveBeenCalledWith("SELECT * FROM items ;", []);
  });
});
