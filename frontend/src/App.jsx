import { Routes, Route, Navigate } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"

import Layout from "./pages/Layout"
import HomePage from "./pages/home/HomePage"
import ProfilePage from "./pages/profile/ProfilePage"
import SearchPage from "./pages/search/SearchPage"
import NotificationsPage from "./pages/notifications/NotificationsPage"
import SettingsPage from "./pages/settings/SettingsPage"
import LoginPage from "./pages/auth/LoginPage"
import RegisterPage from "./pages/auth/RegisterPage"

import { PiCircleNotch } from "react-icons/pi"

const App = () => {
    const { data: authUser, isLoading } = useQuery({
        queryKey: ["authUser"],
        queryFn: async () => {
            try {
                const res = await fetch("/api/auth/me")
                const data = await res.json()
                if (data.error) return null
                if (!res.ok) throw new Error(data.error || "Bir şeyler ters gitti")
                return data
            } catch (error) {
                throw error
            }
        },
        retry: false
    })

    if (isLoading) {
        return (
            <div className="h-screen flex items-center justify-center">
                <PiCircleNotch className="w-12 h-12 text-neutral-300 animate-spin" />
            </div>
        )
    }

    return (
        <Routes>
            <Route path="/" element={authUser ? <Layout /> : <Navigate to="/login" />}>
                <Route index element={<HomePage />} />
                <Route path=":username" element={<ProfilePage />} />
                <Route path="/search" element={<SearchPage />} />
                <Route path="/notifications" element={<NotificationsPage />} />
                <Route path="/settings" element={<SettingsPage />} />
            </Route>
            <Route path="/login" element={!authUser ? <LoginPage /> : <Navigate to="/" />} />
            <Route path="/register" element={!authUser ? <RegisterPage /> : <Navigate to="/" />} />
        </Routes>
    )
}

export default App