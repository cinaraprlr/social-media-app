import { useEffect } from "react"
import { useQuery } from "@tanstack/react-query"

import Post from "./Post"

import { PiCircleNotch } from "react-icons/pi"

const Posts = ({ feedType, username, userId }) => {
    const getPostEndpoint = () => {
        switch (feedType) {
            case "forYou":
                return "/api/post/all"
            case "following":
                return "/api/post/following"
            case "posts":
                return `/api/post/user/${username}`
            case "saved":
                return `/api/post/saved/${userId}`
            case "likes":
                return `/api/post/likes/${userId}`
            default:
                return "/api/post/all"
        }
    }

    const POST_ENDPOINT = getPostEndpoint()

    const { data: posts, isLoading, isRefetching, refetch } = useQuery({
        queryKey: ["posts"],
        queryFn: async () => {
            try {
                const res = await fetch(POST_ENDPOINT)
                const data = await res.json()
                if (!res.ok) throw new Error(data.error || "Bir şeyler ters gitti")
                return data
            } catch (error) {
                throw error
            }
        }
    })

    useEffect(() => {
        refetch()
    }, [feedType, refetch, username])

    return (
        <>
            {(isLoading || isRefetching) && (
                <div className="flex items-center justify-center">
                    <PiCircleNotch className="w-6 h-6 m-4 text-neutral-300 animate-spin" />
                </div>
            )}
            {!isLoading && !isRefetching && posts?.length === 0 && <p className="mt-4 text-neutral-500 text-lg text-center">Gösterilecek içerik bulunamadı</p>}
            {!isLoading && !isRefetching && posts && (
                <>
                    {posts.map((post) => (
                        <Post key={post._id} post={post} />
                    ))}
                </>
            )}
        </>
    )
}

export default Posts