import { useState, useRef, useEffect } from "react"

const useModal = () => {
    const [isOpen, setIsOpen] = useState(false)
    const modalRef = useRef(null)

    const toggleModal = () => {
        setIsOpen(!isOpen)
    }

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (modalRef.current && !modalRef.current.contains(event.target)) {
                setIsOpen(false)
            }
        }

        document.addEventListener("mousedown", handleClickOutside)
        return () => {
            document.removeEventListener("mousedown", handleClickOutside)
        }
    }, [])

    return { isOpen, toggleModal, modalRef }
}

export default useModal