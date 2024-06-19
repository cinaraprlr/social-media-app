import { v2 as cloudinary } from "cloudinary"

import User from "../models/User.js"
import Post from "../models/Post.js"
import Notification from "../models/Notification.js"

export const getAllPosts = async (req, res) => {
    try {
        const posts = await Post.find()
            .sort({ createdAt: -1 })
            .populate({
                path: "user",
                select: "-password"
            })
            .populate({
                path: "comments.user",
                select: "-password"
            })

        if (posts.length === 0) {
            return res.status(200).json([])
        }

        res.status(200).json(posts)
    } catch (error) {
        console.log("Error in getAllPosts controller", error.message)
        res.status(500).json({ error: "Internal Server Error" })
    }
}

export const getFollowingPosts = async (req, res) => {
    try {
        const userId = req.user._id
        const user = await User.findById(userId)
        
        if (!user) {
            return res.status(404).json({ error: "Kullanıcı bulunamadı" })
        }

        const followings =  user.followings

        const feedPosts = await Post.find({ user: { $in: followings } })
            .sort({ createdAt: -1 })
            .populate({
                path: "user",
                select: "-password"
            })
            .populate({
                path: "comments.user",
                select: "-password"
            })

        res.status(200).json(feedPosts)
    } catch (error) {
        console.log("Error in getFollowingPosts controller", error.message)
        res.status(500).json({ error: "Internal Server Error" })
    }
}

export const getLikedPosts = async (req, res) => {
    const userId = req.params.id

    try {
        const user = await User.findById(userId)
        
        if (!user) {
            return res.status(404).json({ error: "Kullanıcı bulunamadı" })
        }
        
        const likedPosts = await Post.find({ _id: { $in: user.likedPosts } })
            .sort({ createdAt: -1 })
            .populate({
                path: "user",
                select: "-password"
            })
            .populate({
                path: "comments.user",
                select: "-password"
            })

        res.status(200).json(likedPosts)
    } catch (error) {
        console.log("Error in getLikedPosts controller", error.message)
        res.status(500).json({ error: "Internal Server Error" })
    }
}

export const getSavedPosts = async (req, res) => {
    const userId = req.params.id

    try {
        const user = await User.findById(userId)
        
        if (!user) {
            return res.status(404).json({ error: "Kullanıcı bulunamadı" })
        }
        
        const savedPosts = await Post.find({ _id: { $in: user.savedPosts } })
            .sort({ createdAt: -1 })
            .populate({
                path: "user",
                select: "-password"
            })
            .populate({
                path: "comments.user",
                select: "-password"
            })

        res.status(200).json(savedPosts)
    } catch (error) {
        console.log("Error in getSavedPosts controller", error.message)
        res.status(500).json({ error: "Internal Server Error" })
    }
}

export const getUserPosts = async (req, res) => {
    try {
        const { username } = req.params

        const user = await User.findOne({ username })
        
        if (!user) {
            return res.status(404).json({ error: "Kullanıcı bulunamadı" })
        }

        const posts = await Post.find({ user: user._id })
            .sort({ createdAt: -1 })
            .populate({
                path: "user",
                select: "-password"
            })
            .populate({
                path: "comments.user",
                select: "-password"
            })

        res.status(200).json(posts)
    } catch (error) {
        console.log("Error in getUserPosts controller", error.message)
        res.status(500).json({ error: "Internal Server Error" })
    }
}

export const createPost = async (req, res) => {
    try {
        const { text } = req.body
        let { image } = req.body
        const userId = req.user._id.toString()

        const user = await User.findById(userId)
        
        if (!user) {
            return res.status(404).json({ error: "Kullanıcı bulunamadı" })
        }

        if (!text && !image) {
            return res.status(400).json({ error: "Gönderide resim veya yazı olmalı" })
        }

        if (image) {
            const uploadedResponse = await cloudinary.uploader.upload(image)
            image = uploadedResponse.secure_url
        }

        const newPost = new Post({
            user: userId,
            text,
            image
        })

        await newPost.save()
        res.status(201).json(newPost)
    } catch (error) {
        console.log("Error in createPost controller", error.message)
        res.status(500).json({ error: "Internal Server Error" })
    }
}

export const likeUnlikePost = async (req, res) => {
    try {
        const userId = req.user._id
        const { id: postId } = req.params

        const post = await Post.findById(postId)

        if (!post) {
            return res.status(404).json({ error: "Gönderi bulunamadı" })
        }

        const userLikedPost = post.likes.includes(userId)

        if (userLikedPost) {
            await Post.updateOne({ _id: postId }, { $pull: { likes: userId } })
            await User.updateOne({ _id: userId }, { $pull: { likedPosts: postId } })
            
            const updatedLikes = post.likes.filter((id) => id.toString() !== userId.toString())
            res.status(200).json(updatedLikes)
        } else {
            post.likes.push(userId)
            await User.updateOne({  _id: userId }, { $push: { likedPosts: postId } })
            await post.save()

            const notification = new Notification({
                type: "like",
                from: userId,
                to: post.user
            })
            await notification.save()

            const updatedLikes = post.likes
            res.status(200).json(updatedLikes)
        }
    } catch (error) {
        console.log("Error in likeUnlikePost controller", error.message)
        res.status(500).json({ error: "Internal Server Error" })
    }
}

export const saveUnsavePost = async (req, res) => {
    try {
        const userId = req.user._id
        const { id: postId } = req.params

        const post = await Post.findById(postId)

        if (!post) {
            return res.status(404).json({ error: "Gönderi bulunamadı" })
        }

        const userSavedPost = post.saves.includes(userId)

        if (userSavedPost) {
            await Post.updateOne({ _id: postId }, { $pull: { saves: userId } })
            await User.updateOne({ _id: userId }, { $pull: { savedPosts: postId } })
            
            const updatedSaves = post.saves.filter((id) => id.toString() !== userId.toString())
            res.status(200).json(updatedSaves)
        } else {
            post.saves.push(userId)
            await User.updateOne({  _id: userId }, { $push: { savedPosts: postId } })
            await post.save()

            const updatedSaves = post.saves
            res.status(200).json(updatedSaves)
        }
    } catch (error) {
        console.log("Error in saveUnsavePost controller", error.message)
        res.status(500).json({ error: "Internal Server Error" })
    }
}

export const commentOnPost = async (req, res) => {
    try {
        const { text } = req.body
        const postId = req.params.id
        const userId = req.user._id

        if (!text) {
            return res.status(400).json({ error: "Yorum yapmak için bir şeyler yazmalısın" })
        }

        const post = await Post.findById(postId)

        if (!post) {
            return res.status(404).json({ error: "Gönderi bulunamadı" })
        }

        const comment = { user: userId, text }
        
        post.comments.push(comment)
        await post.save()

        const updatedPost = await Post.findById(post._id)
            .populate({
                path: "user",
                select: "-password"
            })
            .populate({
                path: "comments.user",
                select: "-password"
            })

        res.status(200).json(updatedPost)
    } catch (error) {
        console.log("Error in commentOnPost controller", error.message)
        res.status(500).json({ error: "Internal Server Error" })
    }
}

export const deletePost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id)

        if (!post) {
            return res.status(404).json({ error: "Gönderi bulunamadı" })
        }

        if (post.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({ error: "Gönderiyi sadece sahibi silebilir" })
        }

        if (post.image) {
            const imageId = post.image.split("/").pop().split(".")[0]
            await cloudinary.uploader.destroy(imageId)
        }

        await Post.findByIdAndDelete(req.params.id)

        res.status(200).json({ message: "Gönderi başarıyla silindi" })
    } catch (error) {
        console.log("Error in deletePost controller", error.message)
        res.status(500).json({ error: "Internal Server Error" })
    }
}