"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type User = { id: string; name: string; email: string; isAdmin?: boolean } | null;

export default function AccountLink() {
  const [user, setUser] = useState<User>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setLoaded(true));
  }, []);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.assign("/");
  }

  if (!loaded) return null;

  if (!user) {
    return <Link href="/login">Log in</Link>;
  }

  return (
    <span className="account">
      {user.isAdmin && <Link href="/admin">Admin</Link>}
      <Link href="/orders">Orders</Link>
      {user.name.split(" ")[0]}
      <button type="button" className="link-button" onClick={logout}>
        Log out
      </button>
    </span>
  );
}
