import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"

import useFollow from "../../hooks/useFollow"

import { PiCircleNotch } from "react-icons/pi"

const SearchPage = () => {
    const { data: authUser } = useQuery({ queryKey: ["authUser"] })

    const [query, setQuery] = useState("")
    const [debouncedQuery, setDebouncedQuery] = useState(query)

    const { follow } = useFollow()

    const { data: users, isLoading } = useQuery({
        queryKey: ["searchUsers", debouncedQuery],
        queryFn: async () => {
            try {
                const res = await fetch(`/api/user/search?q=${debouncedQuery}`)
                const data = await res.json()
                if (!res.ok) throw new Error(data.error || "Bir şeyler ters gitti")
                return data
            } catch (error) {
                throw error
            }
        },
        enabled: !!debouncedQuery
    })

    useEffect(() => {
        const handler = setTimeout(() => setDebouncedQuery(query), 300)
        return () => clearTimeout(handler)
    }, [query])

    return (
        <div className="w-[50rem] h-full flex flex-col">
            <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ara"
                className="w-full p-5 bg-neutral-800 rounded-xl text-neutral-300 border-none outline-none placeholder:text-neutral-500 transition-all focus:outline-neutral-500"
            />
            {isLoading && (
                <div className="flex items-center justify-center">
                    <PiCircleNotch className="w-6 h-6 m-8 text-neutral-300 animate-spin" />
                </div>
            )}
            <div className="mt-4 border-t border-neutral-800 flex flex-col">
                {users?.length === 0 && (
                    <p className="mt-4 text-neutral-500 text-lg text-center">Hiç sonuç bulunamadı</p>
                )}
                {users?.map((user, index) => (
                    <Link key={index} to={`/${user.username}`} className="p-4 border-b border-neutral-800 flex items-center justify-between transition-all hover:bg-neutral-900">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-neutral-800 rounded-full overflow-hidden shrink-0">
                                <img src={user.profileImage} className="w-full h-full rounded-full" />
                            </div>
                            <div className="flex flex-col">
                                <span className="text-neutral-300">{user.username}</span>
                                <span className="text-neutral-500 text-sm">{user.fullName}</span>
                            </div>
                        </div>
                        {authUser._id !== user._id && (
                            <button onClick={(e) => { e.preventDefault(), follow(user._id, index) }} className="px-4 py-2 bg-white rounded-xl text-neutral-800 text-xs font-semibold border-none outline-none flex items-center justify-center transition-all active:scale-95">
                                {authUser.followings.includes(user._id) ? "Takibi bırak" : "Takip et"}
                            </button>
                        )}
                    </Link>
                ))}
            </div>
        </div>
    )
}

export default SearchPage