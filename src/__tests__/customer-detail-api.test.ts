import { describe, it, expect, beforeEach, vi } from "vitest";
import { prismaMock, resetStore, seedCustomer } from "./prisma-mock";

vi.mock("@/lib/prisma", () => ({
  prisma: prismaMock,
}));

const { GET, PUT } = await import("@/app/api/customers/[id]/route");

function makeRequest(url: string, options?: RequestInit) {
  return new Request(url, options) as any;
}

describe("GET /api/customers/[id]", () => {
  beforeEach(() => {
    resetStore();
    vi.clearAllMocks();
  });

  it("returns customer with interactions", async () => {
    const customer = seedCustomer({
      name: "テスト会社",
      phone: "03-1234-5678",
      email: "test@test.com",
      memo: "テストメモ",
    });

    const req = makeRequest(`http://localhost/api/customers/${customer.id}`);
    const res = await GET(req, { params: Promise.resolve({ id: customer.id }) });
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.name).toBe("テスト会社");
    expect(data.phone).toBe("03-1234-5678");
    expect(data.email).toBe("test@test.com");
    expect(data.memo).toBe("テストメモ");
    expect(data.interactions).toBeDefined();
  });

  it("returns 404 for non-existent customer", async () => {
    const req = makeRequest("http://localhost/api/customers/nonexistent-id");
    const res = await GET(req, {
      params: Promise.resolve({ id: "nonexistent-id" }),
    });
    const data = await res.json();

    expect(res.status).toBe(404);
    expect(data.error).toBe("顧客が見つかりません");
  });
});

describe("PUT /api/customers/[id]", () => {
  beforeEach(() => {
    resetStore();
    vi.clearAllMocks();
  });

  it("updates customer fields", async () => {
    const customer = seedCustomer({
      name: "旧名前",
      phone: "03-0000-0000",
    });

    const req = makeRequest(`http://localhost/api/customers/${customer.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "新名前",
        phone: "03-1111-1111",
        email: "new@email.com",
        memo: "更新メモ",
      }),
    });

    const res = await PUT(req, {
      params: Promise.resolve({ id: customer.id }),
    });
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.name).toBe("新名前");
    expect(data.phone).toBe("03-1111-1111");
    expect(data.email).toBe("new@email.com");
    expect(data.memo).toBe("更新メモ");
  });

  it("returns 400 when name is missing", async () => {
    const customer = seedCustomer({ name: "テスト会社" });

    const req = makeRequest(`http://localhost/api/customers/${customer.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: "03-9999-9999" }),
    });

    const res = await PUT(req, {
      params: Promise.resolve({ id: customer.id }),
    });
    const data = await res.json();

    expect(res.status).toBe(400);
    expect(data.error).toBe("顧客名は必須です");
  });

  it("returns 400 when name is empty", async () => {
    const customer = seedCustomer({ name: "テスト会社" });

    const req = makeRequest(`http://localhost/api/customers/${customer.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "" }),
    });

    const res = await PUT(req, {
      params: Promise.resolve({ id: customer.id }),
    });

    expect(res.status).toBe(400);
  });

  it("returns 500 when updating non-existent customer", async () => {
    const req = makeRequest("http://localhost/api/customers/fake-id", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Test" }),
    });

    const res = await PUT(req, {
      params: Promise.resolve({ id: "fake-id" }),
    });

    expect(res.status).toBe(500);
  });
});
