import bcrypt from "bcryptjs"
import { v2 as cloudinary } from "cloudinary"

import User from "../models/User.js"
import Notification from "../models/Notification.js"

export const getUserProfile = async (req, res) => {
    const { username } = req.params

    try {
        const user = await User.findOne({ username }).select("-password")
        
        if (!user) {
            return res.status(404).json({ message: "Kullanıcı bulunamadı" })
        }

        res.status(200).json(user)
    } catch (error) {
        console.log("Error in getUserProfile controller", error.message)
        res.status(500).json({ error: "Internal Server Error" })
    }
}

export const getSuggestedUsers = async (req, res) => {
    try {
        const userId = req.user._id

        const usersFollowedByMe = await User.findById(userId).select("followings")

        const users = await User.aggregate([
            {
                $match: {
                    _id: { $ne: userId }
                }
            },
            { $sample: { size: 10 } }
        ])

        const filteredUsers = users.filter(user => !usersFollowedByMe.followings.includes(user._id))
        const suggestedUsers = filteredUsers.slice(0, 4)

        suggestedUsers.forEach((user) => (user.password = null))

        res.status(200).json(suggestedUsers)
    } catch (error) {
        console.log("Error in getSuggestedUsers controller", error.message)
        res.status(500).json({ error: "Internal Server Error" })
    }
}

export const getSearchedUsers = async (req, res) => {
    try {
        const query = req.query.q.toLowerCase()

        const results = await User.find({
            $or: [
                { fullName: { $regex: query, $options: "i"} },
                { username: { $regex: query, $options: "i"} }
            ]
        })

        res.json(results)
    } catch (error) {
        console.log("Error in getSearchedUsers controller", error.message)
        res.status(500).json({ error: "Internal Server Error" })
    }
}

export const followUnfollowUser = async (req, res) => {
    try {
        const { id } = req.params
        const userToModify = await User.findById(id)
        const currentUser = await User.findById(req.user._id)

        if (id === req.user._id.toString()) {
            return res.status(400).json({ error: "Kendini takip edemezsin" })
        }

        if (!userToModify || !currentUser) {
            return res.status(400).json({ error: "Kullanıcı bulunamadı" })
        }

        const isFollowing = currentUser.followings.includes(id)

        if (isFollowing) {
            await User.findByIdAndUpdate(id, { $pull: { followers: req.user._id } })
            await User.findByIdAndUpdate(req.user._id, { $pull: { followings: id } })
            res.status(200).json({ message: "Kullanıcıyı takibi bıraktın" })
        } else {
            await User.findByIdAndUpdate(id, { $push: { followers: req.user._id } })
            await User.findByIdAndUpdate(req.user._id, { $push: { followings: id } })
            
            const notification = new Notification({
                type: "follow",
                from: req.user._id,
                to: userToModify._id
            })

            await notification.save()

            res.status(200).json({ message: "Kullanıcıyı takip ediyorsun" })
        }
    } catch (error) {
        console.log("Error in followUnfollowUser controller", error.message)
        res.status(500).json({ error: "Internal Server Error" })
    }
}

export const updateUser = async (req, res) => {
    const { fullName, username, email, biography, currentPassword, newPassword } = req.body
    let { profileImage } = req.body

    const userId = req.user._id

    try {
        let user = await User.findById(userId)

        if (!user) {
            return res.status(404).json({ message: "Kullanıcı bulunamadı" })
        }

        if ((!newPassword && currentPassword) || (!currentPassword && newPassword)) {
            return res.status(400).json({ error: "Lütfen eski ve yeni şifrenizi girin" })
        }

        if (currentPassword && newPassword) {
            const isMatch = await bcrypt.compare(currentPassword, user.password)
            if (!isMatch) {
                return res.status(400).json({ error: "Lütfen şifrenizi doğru girdiğinizden emin olun" })
            }

            if (newPassword.length < 6) {
                return res.status(400).json({ error: "Şifre en az 6 karakterden oluşmalıdır" })
            }

            const salt = await bcrypt.genSalt(10)
            user.password = await bcrypt.hash(newPassword, salt)
        }

        if (profileImage) {
            if (user.profileImage) {
                await cloudinary.uploader.destroy(user.profileImage.split("/").pop().split(".")[0])
            }

            const uploadedResponse = await cloudinary.uploader.upload(profileImage)
            profileImage = uploadedResponse.secure_url
        }

        user.fullName = fullName || user.fullName
        user.username = username || user.username
        user.email = email || user.email
        user.biography = biography || user.biography
        user.profileImage = profileImage || user.profileImage

        user = await user.save()

        user.password = null

        return res.status(200).json(user)
    } catch (error) {
        console.log("Error in updateUser controller", error.message)
        res.status(500).json({ error: "Internal Server Error" })
    }
}