import { Link } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"

import useFollow from "../hooks/useFollow"

import { PiCircleNotch } from "react-icons/pi"

const RightPanel = () => {
    const { data: suggestedUsers, isLoading } = useQuery({
        queryKey: ["suggestedUsers"],
        queryFn: async () => {
            try {
                const res = await fetch("/api/user/suggested")
                const data = await res.json()
                if (!res.ok) throw new Error(data.error || "Bir şeyler ters gitti")
                return data
            } catch (error) {
                throw error
            }
        }
    })

    const { follow } = useFollow()

    return (
        <div className="sticky top-0 w-80 h-screen">
            <div className="pt-12">
                {suggestedUsers && suggestedUsers.length > 0 && (
                    <div className="flex justify-between">
                        <h1 className="text-neutral-500 font-semibold">
                            Önerilen kullanıcılar
                        </h1>
                        <button className="text-neutral-300 text-sm border-none outline-none transition-all hover:text-neutral-500">
                            Hepsini gör
                        </button>
                    </div>
                )}
                <div className="mt-4 flex flex-col gap-y-4">
                    {isLoading && (
                        <div className="flex items-center justify-center">
                            <PiCircleNotch className="w-6 h-6 m-4 text-neutral-300 animate-spin" />
                        </div>
                    )}
                    {suggestedUsers?.length === 0 && (
                        <p className="text-neutral-500 font-semibold">Önerilecek kullanıcı bulunamadı</p>
                    )}
                    {!isLoading && suggestedUsers.map((user, index) => (
                        <div key={index} className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <Link to={`/${user.username}`} className="w-12 h-12 bg-neutral-800 rounded-full overflow-hidden shrink-0">
                                    <img src={user.profileImage} className="w-full h-full rounded-full" />
                                </Link>
                                <div className="flex flex-col">
                                    <Link to={`/${user.username}`} className="text-neutral-300">{user.username}</Link>
                                    <span className="text-neutral-500 text-sm">{user.fullName}</span>
                                </div>
                            </div>
                            <button onClick={(e) => { e.preventDefault(), follow(user._id, index) }} className="px-4 py-2 bg-white rounded-xl text-neutral-800 text-xs font-semibold border-none outline-none flex items-center justify-center transition-all active:scale-95">
                                Takip et
                            </button>
                        </div>
                    ))}
                </div>
                <div className="mt-8 text-neutral-500 font-light text-xs flex flex-col gap-y-2">
                    <div className="flex flex-wrap gap-x-4 gap-y-1">
                        <Link to="/" className="hover:underline">Hakkında</Link>
                        <Link to="/" className="hover:underline">Yardım</Link>
                        <Link to="/" className="hover:underline">Güvenlik</Link>
                        <Link to="/" className="hover:underline">Şartlar ve koşullar</Link>
                        <Link to="/" className="hover:underline">Gizlilik politikası</Link>
                        <Link to="/" className="hover:underline">Topluluk kuralları</Link>
                    </div>
                    <span>© 2024 Social Media App</span>
                </div>
            </div>
        </div>
    )
}

export default RightPanel