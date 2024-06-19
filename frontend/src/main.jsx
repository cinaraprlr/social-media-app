import "./index.css"
import React from "react"
import ReactDOM from "react-dom/client"
import App from "./App"
import { BrowserRouter } from "react-router-dom"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { Toaster } from "react-hot-toast"

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            refetchOnWindowFocus: false
        }
    }
})

ReactDOM.createRoot(document.getElementById("root")).render(
    <React.StrictMode>
        <BrowserRouter>
            <QueryClientProvider client={queryClient}>
                <App />
                <Toaster
                    position="top-center"
                    toastOptions={{
                        style: {
                            background: "#262626",
                            color: "#D4D4D4",
                            padding: "1rem"
                        }
                    }}
                />
            </QueryClientProvider>
        </BrowserRouter>
    </React.StrictMode>
)