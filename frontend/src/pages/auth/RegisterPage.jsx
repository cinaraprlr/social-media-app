import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useMutation } from "@tanstack/react-query"
import { toast } from "react-hot-toast"

import { PiCircleNotch } from "react-icons/pi"

const RegisterPage = () => {
    const [formData, setFormData] = useState({
        fullName: "",
        username: "",
        email: "",
        password: "",
        confirmPassword: ""
    })

    const navigate = useNavigate()

    const { mutate: register, isError, isPending, error } = useMutation({
        mutationFn: async ({ fullName, username, email, password, confirmPassword }) => {
            try {
                const res = await fetch("/api/auth/register", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ fullName, username, email, password, confirmPassword })
                })
                const data = await res.json()
                if (!res.ok) throw new Error(data.error || "Bir şeyler ters gitti")
                return data
            } catch (error) {
                throw error
            }
        },
        onSuccess: () => {
            toast.success("Hesap başarıyla oluşturuldu")
            navigate("/login")
        }
    })

    const handleSubmit = (e) => {
        e.preventDefault()
        register(formData)
    }

    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value })
    }

    return (
        <div className="relative h-screen flex items-center justify-center">
            <Link to="/" className="absolute top-12 transition-all active:scale-[90%]">
                <img src="logo.svg" className="w-12 h-12" />
            </Link>
            <div className="w-[25rem] flex flex-col items-center gap-y-4">
                <div className="w-full">
                    <h1 className="text-xl text-neutral-300">Kayıt ol</h1>
                    <p className="text-neutral-500">Bir hesap oluştur</p>
                    {isError && <p className='text-red-400'>{error.message}</p>}
                </div>
                <form onSubmit={handleSubmit} className="w-full flex flex-col gap-y-2">
                    <input
                        type="text"
                        name="fullName"
                        placeholder="İsim"
                        onChange={handleInputChange}
                        value={formData.fullName}
                        className="p-5 bg-neutral-800 rounded-xl text-neutral-300 border-none outline-none placeholder:text-neutral-500 transition-all focus:outline-neutral-500"
                    />
                    <input
                        type="text"
                        name="username"
                        placeholder="Kullanıcı adı"
                        onChange={handleInputChange}
                        value={formData.username}
                        className="p-5 bg-neutral-800 rounded-xl text-neutral-300 border-none outline-none placeholder:text-neutral-500 transition-all focus:outline-neutral-500"
                    />
                    <input
                        type="text"
                        name="email"
                        placeholder="E-posta"
                        onChange={handleInputChange}
                        value={formData.email}
                        className="p-5 bg-neutral-800 rounded-xl text-neutral-300 border-none outline-none placeholder:text-neutral-500 transition-all focus:outline-neutral-500"
                    />
                    <input
                        type="password"
                        name="password"
                        placeholder="Şifre"
                        onChange={handleInputChange}
                        value={formData.password}
                        className="p-5 bg-neutral-800 rounded-xl text-neutral-300 border-none outline-none placeholder:text-neutral-500 transition-all focus:outline-neutral-500"
                    />
                    <input
                        type="password"
                        name="confirmPassword"
                        placeholder="Şifre tekrar"
                        onChange={handleInputChange}
                        value={formData.confirmPassword}
                        className="p-5 bg-neutral-800 rounded-xl text-neutral-300 border-none outline-none placeholder:text-neutral-500 transition-all focus:outline-neutral-500"
                    />
                    <button
                        type="submit"
                        className="p-5 bg-white rounded-xl text-neutral-800 flex items-center justify-center transition-all active:scale-[97%] disabled:text-neutral-300 disabled:scale-100"
                        disabled={isPending && !formData.fullName || !formData.username || !formData.email || !formData.password || !formData.confirmPassword}
                    >
                        {isPending ? <PiCircleNotch className="w-6 h-6 animate-spin" /> : "Kayıt ol"}
                    </button>
                </form>
                <div className="w-full flex items-center justify-center">
                    <div className="w-full h-[0.05rem] bg-neutral-700"></div>
                    <p className="p-5 text-neutral-500 font-light">veya</p>
                    <div className="w-full h-[0.05rem] bg-neutral-700"></div>
                </div>
                <Link to="/login" className="w-full p-5 border border-neutral-700 rounded-xl text-neutral-500 font-light flex items-center justify-center transition-all active:scale-[97%]">Giriş yap</Link>
            </div>
            <div className="absolute bottom-4 text-neutral-500 font-light text-sm flex gap-x-4">
                <span>© 2024</span>
                <Link to="/" className="hover:underline">Koşullar</Link>
                <Link to="/" className="hover:underline">Gizlilik ilkesi</Link>
                <Link to="/" className="hover:underline">Çerezler ilkesi</Link>
                <Link to="/" className="hover:underline">Sorun bildir</Link>
            </div>
        </div>
    )
}

export default RegisterPage