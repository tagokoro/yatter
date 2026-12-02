import { ProfileActionButton } from "@/components/ProfileActionButton";
import { ProfileFeed } from "@/components/ProfileFeed";
import { Timeline } from "@/components/Timeline";
import { AUTH_COOKIE_KEY, parseUsernameCookieValue, toAuthenticationHeader } from "@/lib/authCookie";
import { Yweet } from "@/types/yweet";
import Link from "next/link";
import { cookies } from "next/headers"
import { User } from "@/types/user"
import { ProfileHeader } from "@/components/ProfileHeader";

type PageProps = {
    params: Promise<{ username: string }>;
}

type Relationship = {
    id: number;
    following: boolean;
    followed_by: boolean;
};

const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

async function getUser(username : string) {
    const res = await fetch(`${baseUrl}/v1/users/${username}`, {
        cache: "no-store",
    });
    if(res.status === 404) return null;
    if(!res.ok) throw new Error("user fetch failed");
    return (await res.json()) as User;
}

async function getYweetsByUsername(username: string) {
    const res = await fetch(`${baseUrl}/v1/users/${username}/yweets`, {
        cache: "no-store",
    });
    if(!res.ok)return [] as Yweet[];
    return (await res.json()) as Yweet[];
}

async function getRelationshipsByUsername(username: string) {
    let isFollowing = false;
    const cookieStore = await cookies();
    const loginUsername = parseUsernameCookieValue(
        cookieStore.get(AUTH_COOKIE_KEY)?.value
);
    if(loginUsername && loginUsername !== username) {
        const res = await fetch(`${baseUrl}/v1/users/relationships?username=${encodeURIComponent(username)}`,
            {
                cache: "no-store",
                headers: {
                    Authentication: toAuthenticationHeader(loginUsername),
                },
            }
        );
        if(res.ok){
            const relationships = (await res.json()) as Relationship[];
            isFollowing = relationships[0]?.following ?? false;
        }
    }
    return isFollowing;
}

export default async function UserPage({params} : PageProps) {
    const { username } = await params;
    const [user,yweets,isFollowing] = await Promise.all([
        getUser(username),
        getYweetsByUsername(username),
        getRelationshipsByUsername(username)
    ]);

    if(!user) {
        return (
            <Timeline>
                <div className="px-4 py-8 text-center">
                    <p className="text-sm text-gray-500">
                        ユーザーが見つかりませんでした
                    </p>
                    <p className="mt-4">
                        <Link href="/" className="text-sm text-blue-500 hover:underline">
                            トップへ戻る
                        </Link>
                    </p>
                </div>
            </Timeline>
        )
    }

    return (
        <Timeline>
            <ProfileHeader user={user} initialFollowing={isFollowing} />
            <ProfileFeed initialYweets={yweets} />
        </Timeline>
    )
}