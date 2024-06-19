import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "react-hot-toast"

const useFollow = () => {
    const queryClient = useQueryClient()

    const { mutate: follow } = useMutation({
        mutationFn: async (userId) => {
            try {
                const res = await fetch(`/api/user/follow/${userId}`, { method: "POST" })
                const data = await res.json()
                if (!res.ok) throw new Error(data.error || "Bir şeyler ters gitti")
                return data
            } catch (error) {
                throw error
            }
        },
        onSuccess: () => {
            Promise.all([
                queryClient.invalidateQueries({ queryKey: ["authUser"] }),
                queryClient.invalidateQueries({ queryKey: ["suggestedUsers"] })
            ])
        },
        onError: (error) => {
            toast.error(error.message)
        }
    })

    return { follow }
}

export default useFollow