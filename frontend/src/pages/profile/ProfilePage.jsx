import { useState, useRef, useEffect, useCallback } from "react"
import { Link, useParams, useLocation } from "react-router-dom"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "react-hot-toast"
import Cropper from "react-easy-crop"

import Posts from "../../components/Posts"

import { formatMemberSinceDate } from "../../utils/date"
import { getCroppedImage } from "../../utils/cropImage"
import useFollow from "../../hooks/useFollow"
import useModal from "../../hooks/useModal"

import {
    PiCalendar,
    PiPencilSimple,
    PiCircleNotch,
    PiX
} from "react-icons/pi"

const ProfilePage = () => {
    const { data: authUser } = useQuery({ queryKey: ["authUser"] })
    const queryClient = useQueryClient()

    const { username } = useParams()
    const location = useLocation()
    
    const [feedType, setFeedType] = useState("posts")
    const [uploadedImage, setUploadedImage] = useState(null)
    const [crop, setCrop] = useState({ x: 0, y: 0 })
    const [zoom, setZoom] = useState(1)
    const [croppedAreaPixels, setCroppedAreaPixels] = useState(null)
    
    const uploadedImageRef = useRef(null)

    const imageCropModal = useModal()
    
    const { follow } = useFollow()

    const { data: user, isLoading, isRefetching, refetch } = useQuery({
        queryKey: ["userProfile"],
        queryFn: async () => {
            try {
                const res = await fetch(`/api/user/profile/${username}`)
                const data = await res.json()
                if (!res.ok) throw new Error(data.error || "Bir şeyler ters gitti")
                return data
            } catch (error) {
                throw error
            }
        }
    })

    const { mutate: updateProfile, isLoading: isUpdatingProfile } = useMutation({
        mutationFn: async (newProfileImage) => {
            try {
                const res = await fetch("/api/user/update", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ profileImage: newProfileImage })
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
                queryClient.invalidateQueries({ queryKey: ["userProfile"] }),
                queryClient.invalidateQueries({ queryKey: ["posts"] })
            ])
        },
        onError: (error) => {
            toast.error(error.message)
        }
    })

    const isMyProfile = authUser._id === user?._id
    const memberSinceDate = formatMemberSinceDate(user?.createdAt)
    const amIFollowing = authUser.followings.includes(user?._id)

    const handleImageChange = (e) => {
        const file = e.target.files[0]
        if (file) {
            const reader = new FileReader()
            reader.onload = () => {
                setUploadedImage(reader.result)
                imageCropModal.toggleModal()
            }
            reader.readAsDataURL(file)
        }
    }

    const handleCrop = async () => {
        try {
            const croppedImage = await getCroppedImage(uploadedImage, croppedAreaPixels)
            updateProfile(croppedImage)
            imageCropModal.toggleModal()
        } catch (error) {
            throw error
        }
    }

    const onCropComplete = useCallback((croppedArea, croppedAreaPixels) => {
        setCroppedAreaPixels(croppedAreaPixels)
    }, [])

    useEffect(() => {
        const searchParams = new URLSearchParams(location.search)
        if (searchParams.has("saved")) {
            setFeedType("saved")
        } else if (searchParams.has("likes")) {
            setFeedType("likes")
        }
    }, [location.search])
    
    useEffect(() => {
        refetch()
    }, [username, refetch])

    return (
        <>
            <div className="w-[50rem] h-full flex flex-col">
                {!isLoading && !isRefetching && !user && <p className="mt-4 text-neutral-500 text-lg text-center">Kullanıcı bulunamadı</p>}
                {!isLoading && !isRefetching && user && (
                    <>
                        <div className="relative pt-4 border-b border-neutral-800 flex flex-col">
                            <div className="flex gap-4">
                                <div className="relative w-28 h-28 bg-neutral-800 rounded-full shrink-0 group">
                                    <img src={user.profileImage} className="w-full h-full rounded-full" />
                                    {isMyProfile && (
                                        <span className="absolute top-0 right-0 opacity-0 transition-all group-hover:opacity-100">
                                            <PiPencilSimple onClick={() => uploadedImageRef.current.click()} className="w-8 h-8 p-2 bg-neutral-800 rounded-full text-neutral-300 cursor-pointer transition-all hover:bg-neutral-700" />
                                        </span>
                                    )}
                                    <input type="file" accept="image/*" hidden ref={uploadedImageRef} onChange={handleImageChange} />
                                </div>
                                <div className="flex flex-col gap-3">
                                    <div className="flex flex-col gap-1">
                                        <span className="text-neutral-300 text-2xl font-bold">{user?.username}</span>
                                        <span className="text-neutral-500 text-sm">{user?.fullName}</span>
                                    </div>
                                    <div className="flex flex-col gap-1">
                                        <div className="flex items-center gap-2">
                                            <PiCalendar className="w-4 h-4 text-neutral-300" />
                                            <span className="text-neutral-500 text-sm">{memberSinceDate}</span>
                                        </div>
                                        <div className="flex gap-4">
                                            <div className="flex items-center gap-1">
                                                <span className="text-neutral-300 text-sm">{user?.followings.length}</span>
                                                <span className="text-neutral-500 text-sm"> Takip</span>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <span className="text-neutral-300 text-sm">{user?.followers.length}</span>
                                                <span className="text-neutral-500 text-sm"> Takipçi</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            {user?.biography && (
                                <span className="pt-4 text-neutral-300 text-sm break-words">{user?.biography}</span>
                            )}
                            <div className="relative w-ful h-12 my-4 rounded-xl">
                                <div className="absolute inset-0 flex">
                                    <div className={`absolute top-0 w-1/3 h-full bg-neutral-800 rounded-xl transform transition-transform duration-300 ${feedType === "posts" ? "translate-x-0" : feedType === "saved" ? "translate-x-[100%]" : "translate-x-[200%]"}`} />
                                    <button onClick={() => setFeedType("posts")} className={`relative w-1/3 h-full text-center z-10 text-neutral-300 font-semibold transition-all outline-none ${feedType === "posts" ? "pointer-events-none" : ""}`}>
                                        Gönderiler
                                    </button>
                                    <button onClick={() => setFeedType("saved")} className={`relative w-1/3 h-full text-center z-10 text-neutral-300 font-semibold transition-all outline-none ${feedType === "saved" ? "pointer-events-none" : ""}`}>
                                        Kaydedilenler
                                    </button>
                                    <button onClick={() => setFeedType("likes")} className={`relative w-1/3 h-full text-center z-10 text-neutral-300 font-semibold transition-all outline-none ${feedType === "likes" ? "pointer-events-none" : ""}`}>
                                        Beğeniler
                                    </button>
                                </div>
                            </div>
                            <div className="absolute top-4 right-0 flex gap-4">
                                {isMyProfile ? (
                                    <Link to="/settings" className="w-32 h-10 bg-white rounded-xl text-neutral-800 text-sm font-semibold border-none outline-none flex items-center justify-center transition-all active:scale-95">
                                        Profili düzenle
                                    </Link>
                                ) : (
                                    <button onClick={() => follow(user?._id)} className="w-32 h-10 bg-white rounded-xl text-neutral-800 text-sm font-semibold border-none outline-none flex items-center justify-center transition-all active:scale-95">
                                        {amIFollowing ? "Takibi bırak" : "Takip et"}
                                    </button>
                                )}
                            </div>
                        </div>
                        <Posts feedType={feedType} username={username} userId={user?._id} />
                    </>
                )}
            </div>
            <div className={`fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center transition-all ${imageCropModal.isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}>
				<div ref={imageCropModal.modalRef} className={`relative w-[50rem] p-6 bg-neutral-900 rounded-3xl shadow-lg z-10 flex flex-col transition-all ${imageCropModal.isOpen ? "scale-100 top-0" : "scale-95 top-4"}`}>
					<h1 className="mb-4 text-neutral-300 text-2xl">Fotoğrafı düzenle</h1>
					<PiX onClick={imageCropModal.toggleModal} className="absolute top-2 right-2 w-8 h-8 p-2 text-neutral-300 rounded-full cursor-pointer transition-all hover:bg-neutral-700" />
                    <div className="relative aspect-video h-auto mb-4 rounded-xl overflow-hidden">
                        <Cropper
                            image={uploadedImage}
                            aspect={1}
                            crop={crop}
                            zoom={zoom}
                            onCropChange={setCrop}
                            onZoomChange={setZoom}
                            onCropComplete={onCropComplete}
                        />
                    </div>
                    <button onClick={handleCrop} className="p-5 text-neutral-800 bg-white rounded-xl flex items-center justify-center transition-all active:scale-[97%]">
						{isUpdatingProfile ? <PiCircleNotch className="w-6 h-6 animate-spin" /> : "Değişiklikleri kaydet"}
					</button>
				</div>
			</div>
        </>
    )
}

export default ProfilePage