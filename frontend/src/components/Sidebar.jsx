import { Link } from "react-router-dom"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "react-hot-toast"

import CreatePost from "./CreatePost"

import useDropdown from "../hooks/useDropdown"
import useModal from "../hooks/useModal"

import {
    PiHouse,
    PiMagnifyingGlass,
    PiBell,
    PiPlusCircle,
    PiList,
    PiGear,
    PiBookmarksSimple,
    PiHeart,
    PiSignOut,
    PiX
} from "react-icons/pi"

const Sidebar = () => {
    const { data: authUser } = useQuery({ queryKey: ["authUser"] })
    const queryClient = useQueryClient()

    const moreButtonDropdown = useDropdown()
    const logoutModal = useModal()
    const createPostModal = useModal()

    const { mutate: logout } = useMutation({
        mutationFn: async () => {
            try {
                const res = await fetch("/api/auth/logout", { method: "POST" })
                const data = await res.json()
                if (!res.ok) throw new Error(data.error || "Bir şeyler ters gitti")
            } catch (error) {
                throw error
            }
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["authUser"] })
        },
        onError: () => {
            toast.error("Bir şeyler ters gitti")
        }
    })

    return (
        <>
            <div className="sticky top-0 w-80 h-screen p-4 border-r border-neutral-800 flex flex-col justify-between">
                <div className="flex flex-col gap-y-8">
                    <Link to="/" className="w-10 h-10 transition-all active:scale-[90%]">
                        <img src="logo.svg" />
                    </Link>
                    <div className="flex flex-col gap-4">
                        <Link to={`/${authUser.username}`} className="p-2 flex items-center gap-4">
                            <div className="w-12 h-12 bg-neutral-800 rounded-full overflow-hidden shrink-0">
                                <img src={authUser.profileImage} className="w-full h-full rounded-full" />
                            </div>
                            <div className="flex flex-col">
                                <span className="text-neutral-300">{authUser.username}</span>
                                <span className="text-neutral-500 text-sm">{authUser.fullName}</span>
                            </div>
                        </Link>
                        <div className="pt-4 border-t border-neutral-800 flex flex-col gap-4">
                            <Link to="/" className="w-full p-4 rounded-xl text-neutral-300 text-lg flex items-center gap-x-4 transition-all hover:bg-neutral-800 active:bg-neutral-700">
                                <PiHouse className="w-8 h-8" />
                                <span>Ana Sayfa</span>
                            </Link>
                            <Link to="/search" className="w-full p-4 rounded-xl text-neutral-300 text-lg flex items-center gap-x-4 transition-all hover:bg-neutral-800 active:bg-neutral-700">
                                <PiMagnifyingGlass className="w-8 h-8" />
                                <span>Ara</span>
                            </Link>
                            <Link to="/notifications" className="w-full p-4 rounded-xl text-neutral-300 text-lg flex items-center gap-x-4 transition-all hover:bg-neutral-800 active:bg-neutral-700">
                                <PiBell className="w-8 h-8" />
                                <span>Bildirimler</span>
                            </Link>
                            <Link to="/" onClick={createPostModal.toggleModal} className="w-full p-4 rounded-xl text-neutral-300 text-lg flex items-center gap-x-4 transition-all hover:bg-neutral-800 active:bg-neutral-700">
                                <PiPlusCircle className="w-8 h-8" />
                                <span>Oluştur</span>
                            </Link>
                        </div>
                    </div>
                </div>
                <div ref={moreButtonDropdown.dropdownRef}>
                    <button onClick={moreButtonDropdown.toggleDropdown} className="w-full p-4 rounded-xl text-neutral-300 text-lg border-none outline-none flex items-center gap-x-6 transition-all hover:bg-neutral-800 active:bg-neutral-700">
                        <PiList className="w-8 h-8" />
                        <span>Daha fazla</span>
                    </button>
                    <div className={`absolute left-4 w-72 p-2 bg-neutral-800 rounded-xl shadow-lg z-10 flex flex-col gap-y-2 transition-all ${moreButtonDropdown.isOpen ? "opacity-100 scale-100 bottom-24 pointer-events-auto" : "opacity-0 scale-95 bottom-20 pointer-events-none"}`}>
                        <Link to="/settings" onClick={moreButtonDropdown.toggleDropdown} className="w-full p-4 rounded-lg text-neutral-300 text-left flex items-center gap-x-4 transition-all hover:bg-neutral-700">
                            <PiGear className="w-6 h-6" />
                            <span>Ayarlar</span>
                        </Link>
                        <Link to={`/${authUser.username}?saved`} onClick={moreButtonDropdown.toggleDropdown} className="w-full p-4 rounded-lg text-neutral-300 text-left flex items-center gap-x-4 transition-all hover:bg-neutral-700">
                            <PiBookmarksSimple className="w-6 h-6" />
                            <span>Kaydedilenler</span>
                        </Link>
                        <Link to={`/${authUser.username}?likes`} onClick={moreButtonDropdown.toggleDropdown} className="w-full p-4 rounded-lg text-neutral-300 text-left flex items-center gap-x-4 transition-all hover:bg-neutral-700">
                            <PiHeart className="w-6 h-6" />
                            <span>Beğeniler</span>
                        </Link>
                        <div className="w-full h-[0.05rem] bg-neutral-700" />
                        <Link onClick={() => {moreButtonDropdown.toggleDropdown(), logoutModal.toggleModal()}} className="w-full p-4 rounded-lg text-neutral-300 text-left border-none outline-none flex items-center gap-x-4 transition-all hover:bg-neutral-700">
                            <PiSignOut className="w-6 h-6" />
                            <span>Çıkış yap</span>
                        </Link>
                    </div>
                </div>
            </div>
            <div className={`fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center transition-all ${logoutModal.isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}>
				<div ref={logoutModal.modalRef} className={`relative w-[40rem] p-6 bg-neutral-900 rounded-3xl shadow-lg z-10 flex flex-col transition-all ${logoutModal.isOpen ? "scale-100 top-0" : "scale-95 top-4"}`}>
					<h1 className="mb-4 text-neutral-300 text-2xl">Çıkış yapmak istediğinden emin misin?</h1>
					<PiX onClick={logoutModal.toggleModal} className="absolute top-2 right-2 w-8 h-8 p-2 text-neutral-300 rounded-full cursor-pointer transition-all hover:bg-neutral-700" />
					<button onClick={logout} className="p-5 bg-red-400 rounded-xl flex items-center justify-center transition-all active:scale-[97%]">
						Çıkış yap
					</button>
				</div>
			</div>
            <div className={`fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center transition-all ${createPostModal.isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}>
				<div ref={createPostModal.modalRef} className={`relative w-[50rem] p-6 bg-neutral-900 rounded-3xl shadow-lg z-10 flex flex-col transition-all ${createPostModal.isOpen ? "scale-100 top-0" : "scale-95 top-4"}`}>
					<h1 className="mb-4 text-neutral-300 text-2xl">Yeni gönderi</h1>
					<PiX onClick={createPostModal.toggleModal} className="absolute top-2 right-2 w-8 h-8 p-2 text-neutral-300 rounded-full cursor-pointer transition-all hover:bg-neutral-700" />
					<CreatePost modal={createPostModal} />
				</div>
			</div>
        </>
	)
}

export default Sidebar