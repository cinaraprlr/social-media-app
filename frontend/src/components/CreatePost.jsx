import { useEffect, useRef, useState } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "react-hot-toast"
import Picker from '@emoji-mart/react'

import useDropdown from "../hooks/useDropdown"

import {
	PiX,
	PiImageSquare,
	PiSmiley,
	PiCircleNotch
} from "react-icons/pi"

const CreatePost = ({ modal }) => {
	const queryClient = useQueryClient()

    const [text, setText] = useState("")
    const [image, setImage] = useState(null)

	const textareaRef = useRef(null)
    const imageRef = useRef(null)

	const textLimit = 300

	const emojiDropdown = useDropdown()

	let isModal = false
	if (modal) { isModal = true } else { isModal = false }

	const { mutate: createPost, isPending, isError, error } = useMutation({
		mutationFn: async ({ text, image }) => {
			try {
				const res = await fetch("/api/post/create", {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ text, image })
				})
				const data = await res.json()
				if (!res.ok) throw new Error(data.error || "Bir şeyler ters gitti")
				return data
			} catch (error) {
				throw error
			}
		},
		onSuccess: () => {
			setText("")
			setImage(null)
			imageRef.current.value = null
			if (isModal) modal.toggleModal()
			toast.success("Gönderi başarıyla oluşturuldu")
			queryClient.invalidateQueries({ queryKey: ["posts"] })
		}
	})

    const handleSubmit = (e) => {
        e.preventDefault()
		createPost({ text, image })
    }

    const handleImageChange = (e) => {
        const file = e.target.files[0]
        if (file) {
            const reader = new FileReader()
            reader.onload = () => {
                setImage(reader.result)
            }
            reader.readAsDataURL(file)
        }
    }

	const onEmojiSelect = (emoji) => {
		setText((prevText) => prevText + emoji.native)
	}

	useEffect(() => {
		if (textareaRef.current) {
			textareaRef.current.style.height = "auto"
			textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`
		}
	}, [text])

	const radius = 16
  	const circumference = 2 * Math.PI * radius
  	const offset = circumference - (text.length / textLimit) * circumference

    return (
        <div className={`flex items-start gap-4 ${isModal ? "" : "py-4 border-y border-neutral-800"}`}>
			<form className="w-full flex flex-col gap-2" onSubmit={handleSubmit}>
				<textarea
					className="w-full max-h-60 text-neutral-300 text-lg resize-none bg-transparent hide-scrollbar border-none outline-none placeholder:text-neutral-500"
					placeholder="Neler oluyor?"
					value={text}
					onChange={(e) => setText(e.target.value)}
					ref={textareaRef}
					maxLength={textLimit}
				/>
				{image && (
					<div className="relative aspect-video bg-neutral-950 rounded-xl border border-neutral-800 cursor-pointer flex items-center justify-center transition-all active:scale-[99%] overflow-hidden">
						<PiX
							className="absolute top-2 right-2 w-8 h-8 p-2 text-neutral-300 bg-neutral-800 rounded-full cursor-pointer transition-all hover:bg-neutral-700"
							onClick={() => {
								setImage(null)
								imageRef.current.value = null
							}}
						/>
						<img
							src={image}
							className="max-w-full max-h-full"
						/>
					</div>
				)}
				<div className="pt-4 flex justify-between border-t border-neutral-800">
					<div className="flex gap-x-2 items-center">
						<PiImageSquare onClick={() => imageRef.current.click()} className="w-8 h-8 text-neutral-300 cursor-pointer transition-all hover:text-neutral-500" />
						<div className="relative" ref={emojiDropdown.dropdownRef}>
							<PiSmiley onClick={emojiDropdown.toggleDropdown} className="w-8 h-8 text-neutral-300 cursor-pointer transition-all hover:text-neutral-500" />
							<div className={`absolute transition-all ${emojiDropdown.isOpen ? "opacity-100 scale-100 top-10 pointer-events-auto" : "opacity-0 scale-95 top-6 pointer-events-none"}`}>
								<Picker
									onEmojiSelect={onEmojiSelect}
									showPreview={false}
									locale="tr"
								/>
							</div>
						</div>
					</div>
					<input type="file" accept="image/*" hidden ref={imageRef} onChange={handleImageChange} />
					<div className="flex gap-x-2">
						<div className={`relative w-10 h-10 transition-all ${text ? 'opacity-100 scale-100 left-0 pointer-events-auto' : 'opacity-0 scale-75 left-2 pointer-events-none'}`}>
							<svg width="40" height="40" className="absolute top-0 left-0">
								<circle className="text-neutral-800" strokeWidth="3" stroke="currentColor" fill="transparent" r="16" cx="20" cy="20" />
								<circle className="text-neutral-300" strokeWidth="3" strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round" stroke="currentColor" fill="transparent" r="16" cx="20" cy="20" style={{ transform: "rotate(-90deg)", transformOrigin: "50% 50%" }} />
							</svg>
							<div className="absolute top-0 left-0 w-full h-full text-xs text-neutral-500 flex items-center justify-center">
								{textLimit - text.length}
							</div>
						</div>
						<button className="w-24 h-10 bg-white rounded-xl text-neutral-800 text-sm font-semibold border-none outline-none flex items-center justify-center transition-all active:scale-95 disabled:text-neutral-300 disabled:scale-100" disabled={isPending || !text && !image}>
							{isPending ? <PiCircleNotch className="w-6 h-6 animate-spin" /> : "Gönder"}
						</button>
					</div>
				</div>
				{isError && <div className="text-red-400">{error.message}</div>}
			</form>
		</div>
    )
}

export default CreatePost