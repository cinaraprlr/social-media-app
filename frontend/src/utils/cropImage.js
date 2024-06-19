export const getCroppedImage = (imageSrc, pixelCrop) => {
    return new Promise((resolve, reject) => {
        const image = new Image()
        image.onload = () => {
            const canvas = document.createElement("canvas")
            const ctx = canvas.getContext("2d")
            
            canvas.width = pixelCrop.width
            canvas.height = pixelCrop.height
            
            ctx.drawImage(
                image,
                pixelCrop.x,
                pixelCrop.y,
                pixelCrop.width,
                pixelCrop.height,
                0,
                0,
                pixelCrop.width,
                pixelCrop.height
            )
            
            const base64Image = canvas.toDataURL("image/jpeg")
            
            resolve(base64Image)
        }
        
        image.onerror = (error) => {
            reject(error)
        }

        image.src = imageSrc
    })
}