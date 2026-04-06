import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const customerId = request.nextUrl.searchParams.get("customer_id");

  if (!customerId) {
    return NextResponse.json(
      { error: "customer_id is required" },
      { status: 400 }
    );
  }

  const interactions = await prisma.interaction.findMany({
    where: { customerId },
    orderBy: { date: "desc" },
  });

  return NextResponse.json(interactions);
}

export async function POST(request: NextRequest) {
  const body = await request.json();

  if (!body.customerId) {
    return NextResponse.json(
      { error: "顧客IDは必須です" },
      { status: 400 }
    );
  }
  if (!body.content || body.content.trim() === "") {
    return NextResponse.json(
      { error: "対応内容は必須です" },
      { status: 400 }
    );
  }
  if (!body.staffName || body.staffName.trim() === "") {
    return NextResponse.json(
      { error: "担当者名は必須です" },
      { status: 400 }
    );
  }

  const interaction = await prisma.interaction.create({
    data: {
      customerId: body.customerId,
      date: new Date(body.date || new Date()),
      content: body.content.trim(),
      staffName: body.staffName.trim(),
    },
  });

  return NextResponse.json(interaction, { status: 201 });
}
