import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";

const COOKIE_NAME = "gadget-hub-session";
const WEEK_IN_SECONDS = 60 * 60 * 24 * 7;

function getSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error("JWT_SECRET must be set and at least 16 characters long");
  }
  return new TextEncoder().encode(secret);
}

// Signs a token holding the user id and stores it in an httpOnly cookie,
// so JavaScript running in the browser cannot read it.
export async function createSession(userId: string) {
  const token = await new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecret());

  cookies().set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: WEEK_IN_SECONDS,
  });
}

// The admin is whoever registered with the email set in ADMIN_EMAIL.
// It lives in the server environment, so nobody can promote themselves from the browser.
export function isAdminEmail(email: string): boolean {
  const admin = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  return Boolean(admin) && email.toLowerCase() === admin;
}

export function destroySession() {
  cookies().delete(COOKIE_NAME);
}

export async function getCurrentUser() {
  const token = cookies().get(COOKIE_NAME)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getSecret());
    if (!payload.sub) return null;

    await connectDB();
    const user = await User.findById(payload.sub).lean();
    if (!user) return null;

    return {
      id: String(user._id),
      name: user.name,
      email: user.email,
      isAdmin: isAdminEmail(user.email),
    };
  } catch {
    // Expired, tampered or malformed token: treat as logged out.
    return null;
  }
}
