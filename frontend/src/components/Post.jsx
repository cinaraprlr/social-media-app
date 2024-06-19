import { useState } from "react"
import { Link } from "react-router-dom"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "react-hot-toast"
import Picker from '@emoji-mart/react'

import { formatPostDate } from "../utils/date"
import useModal from "../hooks/useModal"
import useDropdown from "../hooks/useDropdown"

import {
	PiCircleNotch,
    PiHeart,
    PiHeartFill,
    PiChatCircle,
	PiPaperPlaneTilt,
    PiBookmarkSimple,
	PiBookmarkSimpleFill,
	PiSmiley,
    PiTrash,
	PiX
} from "react-icons/pi"

const Post = ({ post }) => {
	const { data: authUser } = useQuery({ queryKey: ["authUser"] })
	const queryClient = useQueryClient()

    const [comment, setComment] = useState("")

	const postOwner = post.user
    const isMyPost = authUser._id === postOwner._id
    const isLiked = post.likes.includes(authUser._id)
    const isSaved = post.saves.includes(authUser._id)
    const formattedDate = formatPostDate(post.createdAt)

	const deleteModal = useModal()
	const commentsModal = useModal()
	const emojiDropdown = useDropdown()
	
	const { mutate: deletePost, isPending: isDeleting } = useMutation({
		mutationFn: async () => {
			try {
				const res = await fetch(`/api/post/${post._id}`, { method: "DELETE" })
				const data = await res.json()
				if (!res.ok) throw new Error(data.error || "Bir şeyler ters gitti")
				return data
			} catch (error) {
				throw error
			}
		},
		onSuccess: () => {
			toast.success("Gönderi başarıyla silindi")
			queryClient.invalidateQueries({ queryKey: ["posts"] })
		}
	})

	const { mutate: likePost, isPending: isLiking } = useMutation({
		mutationFn: async () => {
			try {
				const res = await fetch(`/api/post/like/${post._id}`, { method: "POST" })
				const data = await res.json()
				if (!res.ok) throw new Error(data.error || "Bir şeyler ters gitti")
				return data
			} catch (error) {
				throw error
			}
		},
		onSuccess: (updatedLikes) => {
			queryClient.setQueryData(["posts"], (oldData) => {
				return oldData.map(p => {
					if (p._id === post._id) {
						return {...p, likes: updatedLikes}
					}
					return p
				})
			})
		},
		onError: (error) => {
			toast.error(error.message)
		}
	})

	const { mutate: savePost, isPending: isSaving } = useMutation({
		mutationFn: async () => {
			try {
				const res = await fetch(`/api/post/save/${post._id}`, { method: "POST" })
				const data = await res.json()
				if (!res.ok) throw new Error(data.error || "Bir şeyler ters gitti")
				return data
			} catch (error) {
				throw error
			}
		},
		onSuccess: (updatedSaves) => {
			queryClient.setQueryData(["posts"], (oldData) => {
				return oldData.map(p => {
					if (p._id === post._id) {
						return {...p, saves: updatedSaves}
					}
					return p
				})
			})
		},
		onError: (error) => {
			toast.error(error.message)
		}
	})

	const { mutate: commentPost, isPending: isCommenting } = useMutation({
		mutationFn: async () => {
			try {
				const res = await fetch(`/api/post/comment/${post._id}`, {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ text: comment })
				})
				const data = await res.json()
				if (!res.ok) throw new Error(data.error || "Bir şeyler ters gitti")
				return data
			} catch (error) {
				throw error
			}
		},
		onSuccess: (updatedPost) => {
			toast.success("Yorum yaptın")
			setComment("")
			queryClient.setQueryData(["posts"], (oldData) => {
				return oldData.map(p => {
					if (p._id === post._id) {
						return {...p, comments: updatedPost.comments}
					}
					return p
				})
			})
		},
		onError: (error) => {
			toast.error(error.message)
		}
	})

	const onEmojiSelect = (emoji) => {
		setComment((prevText) => prevText + emoji.native)
	}

    const handlePostComment = (e) => {
        e.preventDefault()
		if (isCommenting) return
		commentPost()
    }

    const handleLikePost = (e) => {
		e.preventDefault()
		if (isLiking) return
		likePost()
	}

	const handleSavePost = (e) => {
		e.preventDefault()
		if (isLiking) return
		savePost()
	}

    return (
		<>
			<div className="w-full py-4 border-b border-neutral-800 group/delete flex flex-col gap-2">
				<div className="flex justify-between">
					<div className="flex items-center gap-4">
						<Link to={`/${postOwner.username}`} className="w-12 h-12 bg-neutral-800 rounded-full overflow-hidden shrink-0">
							<img src={postOwner.profileImage} className="w-full h-full rounded-full" />
						</Link>
						<div className="flex flex-col">
							<div className="flex items-center gap-2">
								<Link to={`/${postOwner.username}`} className="text-neutral-300">
									{postOwner.username}
								</Link>
								<span className="text-neutral-500 text-sm select-none">·</span>
								<span className="text-neutral-500 text-sm">{formattedDate}</span>
							</div>
							<span className="text-neutral-500 text-sm">{postOwner.fullName}</span>
						</div>
					</div>
					{isMyPost && (
						<span onClick={deleteModal.toggleModal} className="opacity-0 transition-all group-hover/delete:opacity-100">
							<PiTrash className="w-8 h-8 p-2 bg-neutral-800 rounded-full text-neutral-300 cursor-pointer transition-all hover:bg-neutral-700" />
						</span>
					)}
				</div>
				<div className="flex flex-col">
					<div className="flex flex-col gap-2">
						{post.text && (
							<span className="text-neutral-300 break-words">{post.text}</span>
						)}
						{post.image && (
							<div className="aspect-video bg-neutral-950 rounded-xl border border-neutral-800 cursor-pointer flex items-center justify-center transition-all active:scale-[99%] overflow-hidden">
								<img src={post.image} className="max-w-full max-h-full object-cover select-none" />
							</div>
						)}
					</div>
					<div className="my-2 flex justify-between">
						<div className="flex items-center justify-start gap-2">
							<button onClick={handleLikePost} className="border-none outline-none transition-all active:scale-75">
								{(isLiked && isLiking) || (!isLiked && !isLiking) ? <PiHeart className="w-7 h-7 text-neutral-500 transition-all hover:text-neutral-300" /> : <PiHeartFill className="w-7 h-7 text-red-500" />}
							</button>
							<button onClick={commentsModal.toggleModal} className="text-neutral-500 border-none outline-none transition-all hover:text-neutral-300 active:scale-75">
								<PiChatCircle className="w-7 h-7" />
							</button>
							<button className="text-neutral-500 border-none outline-none transition-all hover:text-neutral-300 active:scale-75">
								<PiPaperPlaneTilt className="w-7 h-7" />
							</button>
						</div>
						<button onClick={handleSavePost} className="border-none outline-none transition-all active:scale-75">
							{(isSaved && isSaving) || (!isSaved && !isSaving) ? <PiBookmarkSimple className="w-7 h-7 text-neutral-500 transition-all hover:text-neutral-300" /> : <PiBookmarkSimpleFill className="w-7 h-7 text-neutral-300" />}
						</button>
					</div>
					<div className="flex flex-col items-start">
						<span className="text-sm text-neutral-300">
							{post.likes.length} beğenme
						</span>
						<span onClick={commentsModal.toggleModal} className="text-sm text-neutral-500 cursor-pointer">
							{post.comments.length} yorumun tümünü gör
						</span>
					</div>
				</div>
			</div>
			<div className={`fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center transition-all ${deleteModal.isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}>
				<div ref={deleteModal.modalRef} className={`relative w-[40rem] p-6 bg-neutral-900 rounded-3xl shadow-lg z-10 flex flex-col transition-all ${deleteModal.isOpen ? "scale-100 top-0" : "scale-95 top-4"}`}>
					<h1 className="text-neutral-300 text-2xl">Gönderiyi silmek istediğinden emin misin?</h1>
					<p className="mb-4 text-neutral-500">Bu işlem geri alınamaz</p>
					<PiX onClick={deleteModal.toggleModal} className="absolute top-2 right-2 w-8 h-8 p-2 text-neutral-300 rounded-full cursor-pointer transition-all hover:bg-neutral-700" />
					<button onClick={deletePost} className="p-5 bg-red-400 rounded-xl flex items-center justify-center transition-all active:scale-[97%]">
						{isDeleting ? <PiCircleNotch className="w-6 h-6 animate-spin" /> : "Gönderiyi sil"}
					</button>
				</div>
			</div>
			<div className={`fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center transition-all ${commentsModal.isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}>
				<div ref={commentsModal.modalRef} className={`relative w-[40rem] p-6 bg-neutral-900 rounded-3xl shadow-lg z-10 flex flex-col transition-all ${commentsModal.isOpen ? "scale-100 top-0" : "scale-95 top-4"}`}>
					<h1 className="pb-4 text-neutral-300 text-2xl border-b border-neutral-800">Yorumlar</h1>
					<PiX onClick={commentsModal.toggleModal} className="absolute top-2 right-2 w-8 h-8 p-2 text-neutral-300 rounded-full cursor-pointer transition-all hover:bg-neutral-700" />
					<div className="flex flex-col">
						<div className="max-h-96 flex flex-col overflow-y-auto">
							{post.comments.length === 0 && (
								<p className="pt-4 text-neutral-500 text-sm text-center">
									Henüz yorum yok
								</p>
							)}
							{post.comments.map((comment) => (
								<div key={comment._id} className="py-2 border-b border-neutral-800 flex items-start gap-4">
									<Link to={`/${comment.user.username}`} className="w-12 h-12 bg-neutral-800 rounded-full overflow-hidden shrink-0">
										<img src={comment.user.profileImage} className="w-full h-full rounded-full" />
									</Link>
									<div className="flex flex-col grow">
										<span className="flex items-center gap-2">
											<Link to={`/${comment.user.username}`} className="text-neutral-300 text-sm">{comment.user.username}</Link>
											<span className="text-neutral-500 select-none">·</span>
											<span className="text-neutral-500 text-xs">{formatPostDate(comment.createdAt)}</span>
										</span>
										<div className="text-neutral-300 break-all">{comment.text}</div>
									</div>
								</div>
							))}
						</div>
						<form onSubmit={handlePostComment} className="mt-6 flex items-center gap-2">
							<input
								type="text"
								name="comment"
								placeholder="Bir yorum yap..."
								onChange={(e) => setComment(e.target.value)}
								value={comment}
								maxLength={100}
								className="w-full h-12 px-4 bg-neutral-800 rounded-xl text-neutral-300 border-none outline-none placeholder:text-neutral-500 transition-all focus:outline-neutral-500"
							/>
							<div className="relative" ref={emojiDropdown.dropdownRef}>
								<PiSmiley onClick={emojiDropdown.toggleDropdown} className="w-8 h-8 text-neutral-300 cursor-pointer transition-all hover:text-neutral-500" />
								<div className={`absolute right-0 transition-all ${emojiDropdown.isOpen ? "opacity-100 scale-100 bottom-10 pointer-events-auto" : "opacity-0 scale-95 bottom-6 pointer-events-none"}`}>
									<Picker
										onEmojiSelect={onEmojiSelect}
										showPreview={false}
										locale="tr"
									/>
								</div>
							</div>
							<button type="submit" className="w-28 h-12 bg-white rounded-xl text-neutral-800 text-xs font-semibold border-none outline-none flex items-center justify-center transition-all active:scale-95 disabled:text-neutral-300 disabled:scale-100" disabled={isCommenting || !comment}>
								{isCommenting ? <PiCircleNotch className="w-6 h-6 animate-spin" /> : "Gönder"}
							</button>
						</form>
					</div>
				</div>
			</div>
		</>
    )
}

export default Post