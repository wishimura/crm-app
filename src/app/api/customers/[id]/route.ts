import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const customer = await prisma.customer.findUnique({
    where: { id },
    include: {
      interactions: {
        orderBy: { date: "desc" },
      },
    },
  });

  if (!customer) {
    return NextResponse.json(
      { error: "顧客が見つかりません" },
      { status: 404 }
    );
  }

  return NextResponse.json(customer);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();

  if (!body.name || body.name.trim() === "") {
    return NextResponse.json(
      { error: "顧客名は必須です" },
      { status: 400 }
    );
  }

  const customer = await prisma.customer.update({
    where: { id },
    data: {
      name: body.name.trim(),
      phone: body.phone?.trim() || null,
      email: body.email?.trim() || null,
      memo: body.memo?.trim() || null,
    },
  });

  return NextResponse.json(customer);
}
