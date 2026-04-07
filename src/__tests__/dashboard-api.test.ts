import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  prismaMock,
  resetStore,
  seedCustomer,
  seedInteraction,
} from "./prisma-mock";

vi.mock("@/lib/prisma", () => ({
  prisma: prismaMock,
}));

// Dashboard uses prisma.customer.count and prisma.interaction.count
// which don't exist in our mock yet — add them
prismaMock.customer.count = vi.fn(async (args?: any) => {
  const customers = await prismaMock.customer.findMany();
  if (args?.where?.interactions?.none) {
    // Customers without interactions
    const allInteractions = await prismaMock.interaction.findMany();
    const customerIdsWithInteractions = new Set(
      allInteractions.map((i: any) => i.customerId)
    );
    return customers.filter(
      (c: any) => !customerIdsWithInteractions.has(c.id)
    ).length;
  }
  return customers.length;
}) as any;

prismaMock.interaction.count = vi.fn(async (args?: any) => {
  const interactions = await prismaMock.interaction.findMany();
  if (args?.where?.date?.gte) {
    const since = new Date(args.where.date.gte);
    return interactions.filter(
      (i: any) => new Date(i.date) >= since
    ).length;
  }
  return interactions.length;
}) as any;

const { GET } = await import("@/app/api/dashboard/route");

describe("GET /api/dashboard", () => {
  beforeEach(() => {
    resetStore();
    vi.clearAllMocks();
  });

  it("returns dashboard data with zero counts when empty", async () => {
    const res = await GET();
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.summary.totalCustomers).toBe(0);
    expect(data.summary.monthlyInteractions).toBe(0);
    expect(data.summary.weeklyInteractions).toBe(0);
    expect(data.summary.customersWithoutInteractions).toBe(0);
    expect(data.recentInteractions).toEqual([]);
    expect(data.recentCustomers).toEqual([]);
  });

  it("returns correct counts with data", async () => {
    const c1 = seedCustomer({ name: "顧客A" });
    const c2 = seedCustomer({ name: "顧客B" });
    seedCustomer({ name: "顧客C（未対応）" });

    seedInteraction({
      customerId: c1.id,
      date: new Date().toISOString(),
      content: "今日の対応",
      staffName: "田中",
    });
    seedInteraction({
      customerId: c2.id,
      date: new Date().toISOString(),
      content: "今日の対応2",
      staffName: "佐藤",
    });

    const res = await GET();
    const data = await res.json();

    expect(data.summary.totalCustomers).toBe(3);
    expect(data.recentCustomers).toHaveLength(3);
    expect(data.recentInteractions).toHaveLength(2);
    // c3 has no interactions
    expect(data.summary.customersWithoutInteractions).toBe(1);
  });

  it("limits recent items to 5", async () => {
    // Create 7 customers
    for (let i = 0; i < 7; i++) {
      seedCustomer({ name: `顧客${i}` });
    }

    const res = await GET();
    const data = await res.json();

    expect(data.summary.totalCustomers).toBe(7);
    // findMany with take:5 should limit to 5
    expect(data.recentCustomers.length).toBeLessThanOrEqual(5);
  });
});
