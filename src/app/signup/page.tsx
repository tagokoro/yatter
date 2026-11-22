
// src/app/login/page.tsx

"use client";

import { useAuth } from "@/auth/AuthProvider";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useState } from "react";

export default function Page() {
  const { login } = useAuth();
  const router = useRouter();

  // username / password は useState で持つ
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (username == "" || password == "") {
      alert("ユーザー名またはパスワードが空です。");
      return;
    }
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}/v1/users`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username,
          password,
        }),
      }
    );

    if (!res.ok) {
      alert("新規登録に失敗しました...");
      return;
    }

    const data = (await res.json()) as { username: string };
    try {
      await login(username, password);
      router.push("/");
    } catch {
      alert("新規登録に失敗しました...")
    }
  };
  return (
    <div className="flex flex-col justify-center px-4 mx-auto max-w-sm min-h-[calc(100vh-3.5rem)]">
      <h1 className="mb-6 text-2xl font-bold text-center text-gray-900">
        新規登録
      </h1>
      <form
        className="flex flex-col gap-4"
        onSubmit={handleSubmit}
      >
        <label className="flex flex-col gap-1 text-sm text-gray-700">
          ユーザー名
          <Input
            type="text"
            name="username"
            placeholder="john"
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm text-gray-700">
          パスワード
          <Input
            type="password"
            name="password"
            placeholder="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        <Button type="submit" className="w-full">
          登録
        </Button>
      </form>
      <p className="mt-4 text-sm text-center text-gray-600">
        アカウントをお持ちの場合は{" "}
        <Link href="/signup" className="text-blue-500 hover:underline">
          ログイン
        </Link>
      </p>
    </div>
  );
}
