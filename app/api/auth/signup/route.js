import { NextResponse } from "next/server";
const { createUser, getUserByEmail, getUserByUsername } = require("../../../../lib/db");
const { hashPassword, signToken, sessionCookie } = require("../../../../lib/auth");

export async function POST(req) {
  try {
    const body = await req.json();
    const username = String(body?.username || "").trim();
    const email = String(body?.email || "").trim().toLowerCase();
    const password = String(body?.password || "");

    if (!username || !email || !password) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    }
    if (username.length < 2 || username.length > 32) {
      return NextResponse.json({ error: "Username must be 2–32 characters" }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json({ error: "Password must be at least 6 characters" }, { status: 400 });
    }
    if (await getUserByEmail(email)) {
      return NextResponse.json({ error: "Email is already registered" }, { status: 409 });
    }
    if (await getUserByUsername(username)) {
      return NextResponse.json({ error: "Username is already taken" }, { status: 409 });
    }

    const passwordHash = await hashPassword(password);
    const user = await createUser({ username, email, passwordHash });
    const token = signToken({ userId: user.id, username: user.username });

    const res = NextResponse.json({ user });
    res.headers.set("Set-Cookie", sessionCookie(token));
    return res;
  } catch (error) {
    console.error("[auth signup]", error);
    return NextResponse.json({ error: "Could not create account" }, { status: 500 });
  }
}
