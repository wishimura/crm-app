import { describe, it, expect, beforeEach, vi } from "vitest";
import { prismaMock, resetStore, seedCustomer } from "./prisma-mock";

// Mock prisma before importing routes
vi.mock("@/lib/prisma", () => ({
  prisma: prismaMock,
}));

// Import route handlers after mock
const { GET, POST } = await import("@/app/api/customers/route");

function makeRequest(url: string, options?: RequestInit) {
  return new Request(url, options) as any;
}

describe("GET /api/customers", () => {
  beforeEach(() => {
    resetStore();
    vi.clearAllMocks();
  });

  it("returns empty array when no customers exist", async () => {
    const req = makeRequest("http://localhost/api/customers");
    const res = await GET(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data).toEqual([]);
  });

  it("returns all customers", async () => {
    seedCustomer({ name: "テスト株式会社", phone: "03-1234-5678" });
    seedCustomer({ name: "サンプル合同会社", email: "info@sample.jp" });

    const req = makeRequest("http://localhost/api/customers");
    const res = await GET(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data).toHaveLength(2);
    expect(data[0]).toHaveProperty("id");
    expect(data[0]).toHaveProperty("name");
    expect(data[0]).toHaveProperty("phone");
    expect(data[0]).toHaveProperty("email");
    expect(data[0]).toHaveProperty("lastInteractionDate");
  });

  it("filters by search query (case insensitive)", async () => {
    seedCustomer({ name: "テスト株式会社" });
    seedCustomer({ name: "サンプル合同会社" });

    const req = makeRequest("http://localhost/api/customers?search=テスト");
    const res = await GET(req);
    const data = await res.json();

    expect(data).toHaveLength(1);
    expect(data[0].name).toBe("テスト株式会社");
  });

  it("returns empty array when search matches nothing", async () => {
    seedCustomer({ name: "テスト株式会社" });

    const req = makeRequest("http://localhost/api/customers?search=存在しない");
    const res = await GET(req);
    const data = await res.json();

    expect(data).toHaveLength(0);
  });
});

describe("POST /api/customers", () => {
  beforeEach(() => {
    resetStore();
    vi.clearAllMocks();
  });

  it("creates a customer with all fields", async () => {
    const req = makeRequest("http://localhost/api/customers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "新規株式会社",
        phone: "03-9999-0000",
        email: "new@example.com",
        memo: "新規メモ",
      }),
    });

    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(201);
    expect(data.name).toBe("新規株式会社");
    expect(data.phone).toBe("03-9999-0000");
    expect(data.email).toBe("new@example.com");
    expect(data.memo).toBe("新規メモ");
    expect(data.id).toBeDefined();
  });

  it("creates a customer with only name", async () => {
    const req = makeRequest("http://localhost/api/customers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "名前だけ会社" }),
    });

    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(201);
    expect(data.name).toBe("名前だけ会社");
    expect(data.phone).toBeNull();
    expect(data.email).toBeNull();
    expect(data.memo).toBeNull();
  });

  it("returns 400 when name is missing", async () => {
    const req = makeRequest("http://localhost/api/customers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: "03-1111-2222" }),
    });

    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(400);
    expect(data.error).toBe("顧客名は必須です");
  });

  it("returns 400 when name is empty string", async () => {
    const req = makeRequest("http://localhost/api/customers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "   " }),
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it("trims whitespace from all fields", async () => {
    const req = makeRequest("http://localhost/api/customers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "  スペース会社  ",
        phone: "  03-0000-0000  ",
        email: "  test@test.com  ",
        memo: "  メモ  ",
      }),
    });

    const res = await POST(req);
    const data = await res.json();

    expect(data.name).toBe("スペース会社");
    expect(data.phone).toBe("03-0000-0000");
    expect(data.email).toBe("test@test.com");
    expect(data.memo).toBe("メモ");
  });
});
