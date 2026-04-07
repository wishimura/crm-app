import { vi } from "vitest";

// In-memory store for tests
let customers: Record<string, any> = {};
let interactions: Record<string, any> = {};

export function resetStore() {
  customers = {};
  interactions = {};
}

export function seedCustomer(data: any) {
  const id = data.id || crypto.randomUUID();
  const now = new Date().toISOString();
  const customer = {
    id,
    name: data.name,
    phone: data.phone || null,
    email: data.email || null,
    memo: data.memo || null,
    createdAt: data.createdAt || now,
    updatedAt: data.updatedAt || now,
    ...data,
  };
  customers[id] = customer;
  return customer;
}

export function seedInteraction(data: any) {
  const id = data.id || crypto.randomUUID();
  const interaction = {
    id,
    customerId: data.customerId,
    date: new Date(data.date),
    content: data.content,
    staffName: data.staffName,
    createdAt: data.createdAt || new Date().toISOString(),
  };
  interactions[id] = interaction;
  return interaction;
}

export const prismaMock = {
  customer: {
    findMany: vi.fn(async (args?: any) => {
      let result = Object.values(customers);
      if (args?.where?.name?.contains) {
        const search = args.where.name.contains.toLowerCase();
        result = result.filter((c: any) =>
          c.name.toLowerCase().includes(search)
        );
      }
      if (args?.include?.interactions) {
        result = result.map((c: any) => ({
          ...c,
          interactions: Object.values(interactions)
            .filter((i: any) => i.customerId === c.id)
            .sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime())
            .slice(0, args.include.interactions.take || undefined),
        }));
      }
      if (args?.take) {
        result = result.slice(0, args.take);
      }
      return result;
    }),
    findUnique: vi.fn(async (args: any) => {
      const customer = customers[args.where.id];
      if (!customer) return null;
      if (args?.include?.interactions) {
        return {
          ...customer,
          interactions: Object.values(interactions)
            .filter((i: any) => i.customerId === customer.id)
            .sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime()),
        };
      }
      return customer;
    }),
    create: vi.fn(async (args: any) => {
      const id = crypto.randomUUID();
      const now = new Date().toISOString();
      const customer = {
        id,
        ...args.data,
        createdAt: now,
        updatedAt: now,
      };
      customers[id] = customer;
      return customer;
    }),
    update: vi.fn(async (args: any) => {
      const customer = customers[args.where.id];
      if (!customer) {
        throw new Error("Record not found");
      }
      const updated = {
        ...customer,
        ...args.data,
        updatedAt: new Date().toISOString(),
      };
      customers[args.where.id] = updated;
      return updated;
    }),
  },
  interaction: {
    findMany: vi.fn(async (args?: any) => {
      let result = Object.values(interactions);
      if (args?.where?.customerId) {
        result = result.filter(
          (i: any) => i.customerId === args.where.customerId
        );
      }
      return result.sort(
        (a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime()
      );
    }),
    create: vi.fn(async (args: any) => {
      const id = crypto.randomUUID();
      const interaction = {
        id,
        ...args.data,
        createdAt: new Date().toISOString(),
      };
      interactions[id] = interaction;
      return interaction;
    }),
  },
};
