"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getCurrentUser, logout, AuthUser } from "@/lib/api";

const AuthStatus = () => {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    getCurrentUser()
      .then(current => {
        if (mounted) {
          setUser(current);
        }
      })
      .catch(() => {
        if (mounted) {
          setUser(null);
        }
      })
      .finally(() => {
        if (mounted) {
          setLoading(false);
        }
      });
    return () => {
      mounted = false;
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    setUser(null);
    router.push("/auth/login");
    router.refresh();
  };

  if (loading) {
    return <span className="text-slate-400">Checking...</span>;
  }

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => router.push("/auth/login")}
          className="rounded-md px-3 py-2 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => router.push("/auth/signup")}
          className="rounded-md border border-slate-300 px-3 py-2 text-slate-700 transition hover:bg-slate-100"
        >
          Sign Up
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <span className="text-sm text-slate-600">Hi, {user.name}</span>
      <button
        type="button"
        onClick={handleLogout}
        className="rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-100"
      >
        Sign Out
      </button>
    </div>
  );
};

export default AuthStatus;
