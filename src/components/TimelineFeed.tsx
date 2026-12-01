"use client"

import { useState } from "react";
import { YweetCard } from "@/components/YweetCard";
import type { Yweet } from "@/types/yweet";
import { useAuth } from "@/auth/AuthProvider";
import { PostYweetForm } from "@/components/PostYweetForm";
import { ConfirmDialog } from "@/components/ConfirmDialog";

type TimelineFeedProps = {
    initialYweets: Yweet[];
}

export function TimelineFeed({ initialYweets }: TimelineFeedProps) {
    const { user,getAuthenticationHeader } = useAuth();
    const isLoggedIn = !!user
    const [yweets, setYweets] = useState<Yweet[]>(initialYweets);
    const [deletingId, setDeletingId] = useState<number | null>(null);
    const [isDone, setIsDone] = useState<boolean>(false);
    function handlePosted(created: Yweet) {
        setYweets((prev) => [created, ...prev]);
    }
    const isOpen = deletingId !== null;
    
    function handleDeleteClick(id: number) {
        setDeletingId(id);
        setIsDone(false);
    }

    function handleCancel() {
        setDeletingId(null);
    }
    async function handleConfirm() {
        if(deletingId === null) return;
        const authentication = getAuthenticationHeader();
        if(!authentication){
            setDeletingId(null);
            return;
        }

        try {
            const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_BASE_URL}/v1/yweets/${deletingId}`,
                {
                    method: "DELETE",
                    headers: {
                        Authentication: authentication,
                    },
                }
            );

            if(!res.ok){
                throw new Error("削除に失敗しました");
            }

            setYweets((prev) => prev.filter((yweet) => yweet.id !== deletingId));
            setIsDone(true);
        } catch {
            setDeletingId(null);
            setIsDone(false);
        }
    }
    return (
        <>
            {isLoggedIn && <PostYweetForm onPosted={handlePosted} />}
            {yweets.length == 0 ? (
                <p className="py-8 px-4 text-sm text-center text-gray-500">
                    まだ Yweet がありません
                </p>
            ) : (
                yweets.map((yweet) => {
                    const isOwn = user?.username === yweet.user.username;
                    return (
                        <div key={yweet.id}>
                            <YweetCard
                                key={yweet.id}
                                username={yweet.user.username}
                                content={yweet.content}
                                avatarUrl={yweet.user.avatar}
                                onDelete={isOwn ? () => handleDeleteClick(yweet.id) : undefined }
                            />
                            <ConfirmDialog
                                isOpen={isOpen}
                                message={isDone ? "削除しました" : "このYweetを削除しますか？"}
                                cancelLabel={isDone ? "閉じる" : "キャンセル"}
                                onConfirm={handleConfirm}
                                onCancel={handleCancel}
                            />
                        </div>
                    )
                })
            )}
        </>
    )
}
