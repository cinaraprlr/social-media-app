import { Link } from "react-router-dom"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "react-hot-toast"

import useDropdown from "../../hooks/useDropdown"

import {
    PiGear,
    PiCircleNotch
} from "react-icons/pi"

const NotificationsPage = () => {
	const queryClient = useQueryClient()
	const notificationsDropdown = useDropdown()

	const { data: notifications, isLoading } = useQuery({
		queryKey: ["notifications"],
		queryFn: async () => {
			try {
				const res = await fetch("/api/notification")
				const data = await res.json()
				if (!res.ok) throw new Error(data.error || "Bir şeyler ters gitti")
				return data
			} catch (error) {
				throw error
			}
		}
	})

    const { mutate: deleteNotifications } = useMutation({
		mutationFn: async () => {
			try {
				const res = await fetch("/api/notification", { method: "DELETE" })
				const data = await res.json()
				if (!res.ok) throw new Error(data.error || "Bir şeyler ters gitti")
				return data
			} catch (error) {
				throw error
			}
		},
		onSuccess: () => {
			toast.success("Tüm bildirimler silindi")
			queryClient.invalidateQueries({ queryKey: ["notifications"] })
		},
		onError: (error) => {
			toast.error(error.message)
		}
	})

    return (
        <div className="w-[50rem] h-full flex flex-col">
			<div className="py-4 border-b border-neutral-800 flex items-center justify-between">
				<p className="text-neutral-300 text-2xl font-semibold">Bildirimler</p>
				<div className="relative" ref={notificationsDropdown.dropdownRef}>
					<button onClick={notificationsDropdown.toggleDropdown} className="text-neutral-300 border-none outline-none transition-all hover:text-neutral-500">
						<PiGear className="w-6 h-6" />
					</button>
					<div className={`absolute right-0 w-56 bg-neutral-800 rounded-xl shadow-lg z-10 flex flex-col transition-all ${notificationsDropdown.isOpen ? "opacity-100 scale-100 top-8 pointer-events-auto" : "opacity-0 scale-95 top-6 pointer-events-none"}`}>
						<button onClick={deleteNotifications} className="p-4 rounded-xl text-neutral-300 text-sm border-none outline-none flex items-center transition-all hover:bg-neutral-700">
							Tüm bildirimleri sil
						</button>
					</div>
				</div>
			</div>
			{isLoading && (
				<div className="h-full flex justify-center items-center">
					<PiCircleNotch className="w-12 h-12 m-4 text-neutral-300 animate-spin" />
				</div>
			)}
			{notifications?.length === 0 && <div className="p-4 text-neutral-500 text-center">Bildirim yok</div>}
			{notifications?.map((notification) => (
				<div className="border-b border-neutral-800" key={notification._id}>
					<Link to={`/${notification.from.username}`} className="p-4 flex gap-2 transition-all hover:bg-neutral-900">
						<div className="flex items-center gap-4">
							<div className="w-12 h-12 bg-neutral-800 rounded-full overflow-hidden shrink-0">
								<img src={notification.from.profileImage} className="w-full h-full rounded-full" />
							</div>
							<div>
								<span className="text-neutral-300">{notification.from.username} </span>
								<span className="text-neutral-500">{notification.type === "follow" ? "seni takip etmeye başladı" : "gönderini beğendi"}</span>
							</div>
						</div>
					</Link>
				</div>
			))}
		</div>
    )
}

export default NotificationsPage