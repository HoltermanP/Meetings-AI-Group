import { NextResponse } from "next/server";
import { auth, meetingScope } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id: projectId } = await params;
  const project = await prisma.project.findFirst({
    where: { id: projectId, userId: session.user.id },
  });
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const items = await prisma.actionItem.findMany({
    where: { projectId, OR: [{ meetingId: null }, { meeting: meetingScope(session) }] },
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json(items);
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id: projectId } = await params;
  const project = await prisma.project.findFirst({
    where: { id: projectId, userId: session.user.id },
  });
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json();

  const item = await prisma.actionItem.create({
    data: {
      projectId,
      title: body.title,
      assignee: body.assignee,
      description: body.description,
      dueDate: body.dueDate ? new Date(body.dueDate) : undefined,
    },
  });

  return NextResponse.json(item, { status: 201 });
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id: projectId } = await params;
  const project = await prisma.project.findFirst({
    where: { id: projectId, userId: session.user.id },
  });
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json();

  const item = await prisma.actionItem.findFirst({
    where: {
      id: body.itemId,
      projectId: projectId,
      OR: [{ meetingId: null }, { meeting: meetingScope(session) }],
    },
  });
  if (!item) return NextResponse.json({ error: "Action item not found" }, { status: 404 });

  const data: {
    title?: string;
    assignee?: string | null;
    completed?: boolean;
    dueDate?: Date | null;
    description?: string | null;
  } = {};
  if (typeof body.title === "string") data.title = body.title;
  if (body.assignee !== undefined) data.assignee = body.assignee?.trim?.() ? body.assignee.trim() : null;
  if (typeof body.completed === "boolean") data.completed = body.completed;
  if (body.dueDate !== undefined) {
    data.dueDate = body.dueDate ? new Date(body.dueDate) : null;
  }
  if (body.description !== undefined) {
    data.description = body.description?.trim?.() ? body.description.trim() : null;
  }

  const updated = await prisma.actionItem.update({
    where: { id: body.itemId },
    data,
  });

  return NextResponse.json(updated);
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id: projectId } = await params;
  const project = await prisma.project.findFirst({
    where: { id: projectId, userId: session.user.id },
  });
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json();
  const { itemId } = body;

  const item = await prisma.actionItem.findFirst({
    where: {
      id: itemId,
      projectId: projectId,
      OR: [{ meetingId: null }, { meeting: meetingScope(session) }],
    },
  });
  if (!item) return NextResponse.json({ error: "Action item not found" }, { status: 404 });

  await prisma.actionItem.delete({
    where: { id: itemId },
  });

  return NextResponse.json({ success: true });
}


