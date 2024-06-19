import { useState, useEffect } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "react-hot-toast"

import { PiCircleNotch } from "react-icons/pi"

const SettingsPage = () => {
    const { data: authUser } = useQuery({ queryKey: ["authUser"] })
    const queryClient = useQueryClient()

    const [formData, setFormData] = useState({
		fullName: "",
        username: "",
        email: "",
		biography: "",
        currentPassword: "",
        newPassword: ""
	})

    const textLimit = 150

    const { mutate: updateProfile, isPending: isUpdatingProfile } = useMutation({
        mutationFn: async () => {
            try {
                const res = await fetch("/api/user/update", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(formData)
                })
                const data = await res.json()
                if (!res.ok) throw new Error(data.error || "Bir şeyler ters gitti")
                return data
            } catch (error) {
                throw error
            }
        },
        onSuccess: () => {
            toast.success("Profil güncellendi")
            Promise.all([
                queryClient.invalidateQueries({ queryKey: ["authUser"] }),
                queryClient.invalidateQueries({ queryKey: ["userProfile"] })
            ])
        },
        onError: (error) => {
            toast.error(error.message)
        }
    })

    const handleInputChange = (e) => {
		setFormData({ ...formData, [e.target.name]: e.target.value })
	}

    const handleSubmit = async (e) => {
        e.preventDefault()
        updateProfile()
    }

    useEffect(() => {
        if (authUser) {
            setFormData({
                fullName: authUser.fullName,
                username: authUser.username,
                email: authUser.email,
                biography: authUser.biography,
                currentPassword: "",
                newPassword: ""
            })
        }
    }, [authUser])

    return (
        <div className="w-[50rem] h-full flex flex-col">
			<div className="py-4 border-b border-neutral-800 flex items-center justify-between">
				<p className="text-neutral-300 text-2xl font-semibold">Ayarlar</p>
			</div>
			<div className="py-4 border-b border-neutral-800">
                <h1 className="mb-4 text-neutral-500 text-lg">Hesap</h1>
                <form onSubmit={handleSubmit} className="w-full flex flex-col gap-y-4">
                    <div className="w-full flex items-center justify-between gap-4">
                        <input
                            type="text"
                            name="fullName"
                            placeholder="İsim"
                            onChange={handleInputChange}
                            value={formData.fullName}
                            className="w-full p-5 bg-neutral-800 rounded-xl text-neutral-300 border-none outline-none placeholder:text-neutral-500 transition-all focus:outline-neutral-500"
                        />
                        <input
                            type="text"
                            name="username"
                            placeholder="Kullanıcı adı"
                            onChange={handleInputChange}
                            value={formData.username}
                            className="w-full p-5 bg-neutral-800 rounded-xl text-neutral-300 border-none outline-none placeholder:text-neutral-500 transition-all focus:outline-neutral-500"
                        />
                    </div>
                    <input
                        type="text"
                        name="email"
                        placeholder="E-posta"
                        onChange={handleInputChange}
                        value={formData.email}
                        className="w-full p-5 bg-neutral-800 rounded-xl text-neutral-300 border-none outline-none placeholder:text-neutral-500 transition-all focus:outline-neutral-500"
                    />
                    <div className="relative pb-2 border-b border-neutral-800">
                        <textarea
                            name="biography"
                            placeholder="Biyografi"
                            onChange={handleInputChange}
                            value={formData.biography}
                            maxLength={textLimit}
                            className="w-full p-5 bg-neutral-800 rounded-xl text-neutral-300 resize-none border-none outline-none hide-scrollbar placeholder:text-neutral-500 transition-all focus:outline-neutral-500"
                        />
                        <div className="absolute bottom-6 right-4 text-neutral-500 text-xs flex items-center justify-center">
                            {textLimit - formData.biography.length}
                        </div>
                    </div>
                    <div className="w-full flex items-center justify-between gap-4">
                        <input
                            type="password"
                            name="currentPassword"
                            placeholder="Eski şifre"
                            onChange={handleInputChange}
                            value={formData.currentPassword}
                            className="w-full p-5 bg-neutral-800 rounded-xl text-neutral-300 border-none outline-none placeholder:text-neutral-500 transition-all focus:outline-neutral-500"
                        />
                        <input
                            type="password"
                            name="newPassword"
                            placeholder="Yeni şifre"
                            onChange={handleInputChange}
                            value={formData.newPassword}
                            className="w-full p-5 bg-neutral-800 rounded-xl text-neutral-300 border-none outline-none placeholder:text-neutral-500 transition-all focus:outline-neutral-500"
                        />
                    </div>
                    <button
                        type="submit"
                        className="p-5 bg-white rounded-xl text-neutral-800 flex items-center justify-center transition-all active:scale-[97%] disabled:text-neutral-300 disabled:scale-100"
                        disabled={isUpdatingProfile && !formData.fullName && !formData.username && !formData.email && !formData.biography && !formData.currentPassword && !formData.newPassword}
                    >
                        {isUpdatingProfile ? <PiCircleNotch className="w-6 h-6 animate-spin" /> : "Değişiklikleri kaydet"}
                    </button>
                </form>
            </div>
		</div>
    )
}

export default SettingsPage