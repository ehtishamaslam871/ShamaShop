import { authOptions } from "@/lib/auth";
import { UserRole } from "@/models/User";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";

export async function requireSession() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }

  return { session };
}

export async function requireRole(roles: UserRole[]) {
  const base = await requireSession();

  if ("error" in base) {
    return base;
  }

  if (!roles.includes(base.session.user.role)) {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }

  return base;
}
