import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const search = request.nextUrl.searchParams.get("search") || "";

  const customers = await prisma.customer.findMany({
    where: search
      ? { name: { contains: search, mode: "insensitive" } }
      : undefined,
    include: {
      interactions: {
        orderBy: { date: "desc" },
        take: 1,
        select: { date: true },
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  const result = customers.map((c) => ({
    id: c.id,
    name: c.name,
    phone: c.phone,
    email: c.email,
    lastInteractionDate: c.interactions[0]?.date ?? null,
  }));

  return NextResponse.json(result);
}

export async function POST(request: NextRequest) {
  const body = await request.json();

  if (!body.name || body.name.trim() === "") {
    return NextResponse.json(
      { error: "顧客名は必須です" },
      { status: 400 }
    );
  }

  const customer = await prisma.customer.create({
    data: {
      name: body.name.trim(),
      phone: body.phone?.trim() || null,
      email: body.email?.trim() || null,
      memo: body.memo?.trim() || null,
    },
  });

  return NextResponse.json(customer, { status: 201 });
}
