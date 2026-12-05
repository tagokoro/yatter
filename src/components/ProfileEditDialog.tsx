import { Button } from "@/components/Button";
import { Input } from "./Input";
import React, { useState } from "react";
import { User } from "@/types/user";
import { useAuth } from "@/auth/AuthProvider";

type ProfileEditDialogProps = {
  isOpen: boolean;
  user: User;
  onCancel: () => void;
};

function CameraIcon() {
  return (
    <span className="absolute top-1/2 left-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/40">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6" />
        <circle cx="12" cy="13" r="3" />
        <path d="M19 2v6" />
        <path d="M16 5h6" />
      </svg>
    </span>
  );
}

export function ProfileEditDialog({
  isOpen,
  user,
  onCancel,
}: ProfileEditDialogProps) {
  const { getAuthenticationHeader } = useAuth();
  const [note, setNote] = useState(user.note);
  const [display_name, setDisplayName] = useState(user.display_name);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [headerFile, setHeaderFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [headerPreview, setHeaderPreview] = useState<string | null>(null);

  if (!isOpen) return null;

  function handleAvatarFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.currentTarget?.files && e.currentTarget.files[0]) {
      const targetFile = e.currentTarget.files[0];
      setAvatarFile(targetFile);
      setAvatarPreview(URL.createObjectURL(targetFile));
    }
  }

  function handleHeaderFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.currentTarget?.files && e.currentTarget.files[0]) {
      const targetFile = e.currentTarget.files[0];
      setHeaderFile(targetFile);
      setHeaderPreview(URL.createObjectURL(targetFile));
    }
  }

  async function handleSubmit() {
    const authentication = getAuthenticationHeader();
    if (!authentication) return;

    const formData = new FormData();
    formData.append("display_name", display_name);
    formData.append("note", note);
    if (avatarFile) formData.append("avatar", avatarFile);
    if (headerFile) formData.append("header", headerFile);
    setIsSubmitting(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/v1/users/update_credentials`,
        {
          method: "POST",
          headers: {
            Authentication: authentication,
          },
          body: formData,
        }
      );
      if (!res.ok) return;
      window.location.reload();
    } catch {
      alert("更新に失敗しました");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
      onClick={onCancel}
    >
      <div
        className="w-2xl rounded-lg bg-white p-4 shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <h1 className="text-lg font-bold">プロフィールを編集</h1>
        <form className="grid gap-4 pt-4">
          <label className="relative block cursor-pointer">
            {headerPreview ?? user.header ? (
              <img
                src={headerPreview ?? user.header}
                alt=""
                className="h-36 w-full object-cover"
              />
            ) : (
              <div className="h-36 w-full bg-gray-200" />
            )}
            <CameraIcon />
            <input
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={handleHeaderFileChange}
            />
          </label>
          <label className="relative -mt-14 ml-4 block h-20 w-20 cursor-pointer">
            <img
              src={avatarPreview || user.avatar || "/avatar-default.svg"}
              alt=""
              width={100}
              height={100}
              className="h-20 w-20 rounded-full border-4 border-white object-cover"
            />
            <CameraIcon />
            <input
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={handleAvatarFileChange}
            />
          </label>
          <label>
            display_name
            <Input
              type="text"
              value={display_name}
              onChange={(e) => setDisplayName(e.target.value)}
            />
          </label>
          <label>
            note
            <Input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </label>
        </form>
        <div className="mt-4 flex justify-end gap-2">
          <Button
            onClick={onCancel}
            disabled={isSubmitting}
            className="bg-gray-200 !text-gray-800 hover:bg-gray-300"
          >
            キャンセル
          </Button>
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            更新
          </Button>
        </div>
      </div>
    </div>
  );
}
