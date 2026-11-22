"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/auth/AuthProvider";
import { Header } from "@/components/Header";

/** Header にログイン状態に応じた右側 UI を渡す */
export function HeaderNav() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  if (user) {
    return (
      <Header>
        <span className="text-sm text-gray-600">@{user.username}</span>
        <button
          type="button"
          className="py-1.5 px-4 text-sm font-medium text-white bg-blue-500 rounded-full hover:bg-blue-600"
          onClick={handleLogout}
        >
          ログアウト
        </button>
      </Header>
    );
  }

  return (
    <Header>
      <Link
        href="/signup"
        className="py-1.5 px-4 text-sm font-medium text-gray-600 rounded-full hover:bg-gray-50"
      >
        新規登録
      </Link>
      <Link
        href="/login"
        className="py-1.5 px-4 text-sm font-medium text-blue-500 rounded-full hover:bg-blue-50"
      >
        ログイン
      </Link>
    </Header>
  );
}
