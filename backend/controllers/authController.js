import bcrypt from "bcryptjs"

import { generateTokenAndSetCookie } from "../lib/utils/generateToken.js"

import User from "../models/User.js"

export const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select("-password")
        res.status(200).json(user)
    } catch (error) {
        console.log("Error in getMe controller", error.message)
        res.status(500).json({ error: "Internal Server Error" })
    }
}

export const login = async (req, res) => {
    try {
        const { identifier, password } = req.body
        const user = await User.findOne({ $or: [{ username: identifier }, { email: identifier }] })

        const isPasswordCorrect = await bcrypt.compare(password, user?.password || "")

        if (!user || !isPasswordCorrect) {
            return res.status(400).json({ error: "Geçersiz kullanıcı adı veya şifre" })
        }

        generateTokenAndSetCookie(user._id, res)

        res.status(201).json({
            _id: user._id,
            fullName: user.fullName,
            username: user.username,
            email: user.email,
            followers: user.followers,
            followings: user.followings,
            profileImage: user.profileImage,
            biography: user.biography
        })
    } catch (error) {
        console.log("Error in login controller", error.message)
        res.status(500).json({ error: "Internal Server Error" })
    }
}

export const register = async (req, res) => {
    try {
        const { fullName, username, email, password, confirmPassword } = req.body
        
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

        if (!emailRegex.test(email)) {
            return res.status(400).json({ error: "Geçersiz e-posta formatı" })
        }

        const existingUsername = await User.findOne({ username })

        if (existingUsername) {
            return res.status(400).json({ error: "Bu kullanıcı adına ait zaten bir hesap var" })
        }

        const existingEmail = await User.findOne({ email })
        
        if (existingEmail) {
            return res.status(400).json({ error: "Bu e-posta adresine ait zaten bir hesap var" })
        }

        if (password.length < 6) {
            return res.status(400).json({ error: "Şifre en az 6 karakterden oluşmalıdır" })
        }

        if (password !== confirmPassword) {
            return res.status(400).json({ error: "Şifre ve şifre tekrarı uyuşmuyor" })
        }

        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(password, salt)

        const newUser = new User({
            fullName,
            username,
            email,
            password: hashedPassword
        })

        if (newUser) {
            generateTokenAndSetCookie(newUser._id, res)
            await newUser.save()

            res.status(201).json({
                _id: newUser._id,
                fullName: newUser.fullName,
                username: newUser.username,
                email: newUser.email,
                followers: newUser.followers,
                followings: newUser.followings,
                profileImage: newUser.profileImage,
                biography: newUser.biography
            })
        } else {
            res.status(400).json({ error: "Geçersiz kullanıcı bilgileri" })
        }
    } catch (error) {
        console.log("Error in register controller", error.message)
        res.status(500).json({ error: "Internal Server Error" })
    }
}

export const logout = async (req, res) => {
    try {
        res.cookie("jwt", "", { maxAge: 0 })
        res.status(200).json({ message: "Başarıyla çıkış yapıldı" })
    } catch (error) {
        console.log("Error in logout controller", error.message)
        res.status(500).json({ error: "Internal Server Error" })
    }
}