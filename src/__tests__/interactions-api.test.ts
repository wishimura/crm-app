import { describe, it, expect, beforeEach, vi } from "vitest";
import { prismaMock, resetStore, seedCustomer } from "./prisma-mock";

vi.mock("@/lib/prisma", () => ({
  prisma: prismaMock,
}));

const { GET, POST } = await import("@/app/api/interactions/route");

function makeRequest(url: string, options?: RequestInit) {
  return new Request(url, options) as any;
}

describe("GET /api/interactions", () => {
  beforeEach(() => {
    resetStore();
    vi.clearAllMocks();
  });

  it("returns 400 when customer_id is missing", async () => {
    const req = makeRequest("http://localhost/api/interactions");
    const res = await GET(req);
    const data = await res.json();

    expect(res.status).toBe(400);
    expect(data.error).toBe("customer_id is required");
  });

  it("returns empty array when no interactions exist", async () => {
    const customer = seedCustomer({ name: "テスト会社" });

    const req = makeRequest(
      `http://localhost/api/interactions?customer_id=${customer.id}`
    );
    const res = await GET(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data).toEqual([]);
  });
});

describe("POST /api/interactions", () => {
  beforeEach(() => {
    resetStore();
    vi.clearAllMocks();
  });

  it("creates an interaction with all fields", async () => {
    const customer = seedCustomer({ name: "テスト会社" });

    const req = makeRequest("http://localhost/api/interactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerId: customer.id,
        date: "2026-04-06",
        content: "電話で問い合わせ対応",
        staffName: "田中",
      }),
    });

    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(201);
    expect(data.customerId).toBe(customer.id);
    expect(data.content).toBe("電話で問い合わせ対応");
    expect(data.staffName).toBe("田中");
    expect(data.id).toBeDefined();
  });

  it("returns 400 when customerId is missing", async () => {
    const req = makeRequest("http://localhost/api/interactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        content: "テスト",
        staffName: "田中",
      }),
    });

    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(400);
    expect(data.error).toBe("顧客IDは必須です");
  });

  it("returns 400 when content is missing", async () => {
    const req = makeRequest("http://localhost/api/interactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerId: "some-id",
        staffName: "田中",
      }),
    });

    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(400);
    expect(data.error).toBe("対応内容は必須です");
  });

  it("returns 400 when content is empty whitespace", async () => {
    const req = makeRequest("http://localhost/api/interactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerId: "some-id",
        content: "   ",
        staffName: "田中",
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it("returns 400 when staffName is missing", async () => {
    const req = makeRequest("http://localhost/api/interactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerId: "some-id",
        content: "テスト対応",
      }),
    });

    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(400);
    expect(data.error).toBe("担当者名は必須です");
  });

  it("returns 400 when staffName is empty whitespace", async () => {
    const req = makeRequest("http://localhost/api/interactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerId: "some-id",
        content: "テスト対応",
        staffName: "   ",
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it("trims whitespace from content and staffName", async () => {
    const customer = seedCustomer({ name: "テスト会社" });

    const req = makeRequest("http://localhost/api/interactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerId: customer.id,
        date: "2026-04-06",
        content: "  スペース対応  ",
        staffName: "  田中  ",
      }),
    });

    const res = await POST(req);
    const data = await res.json();

    expect(data.content).toBe("スペース対応");
    expect(data.staffName).toBe("田中");
  });

  it("uses current date when date is not provided", async () => {
    const customer = seedCustomer({ name: "テスト会社" });

    const req = makeRequest("http://localhost/api/interactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerId: customer.id,
        content: "日付なし対応",
        staffName: "田中",
      }),
    });

    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(201);
    expect(data.date).toBeDefined();
  });
});
