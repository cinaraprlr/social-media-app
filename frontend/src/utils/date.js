export const formatPostDate = (createdAt) => {
	const currentDate = new Date()
	const createdAtDate = new Date(createdAt)

	const timeDifferenceInSeconds = Math.floor((currentDate - createdAtDate) / 1000)
	const timeDifferenceInMinutes = Math.floor(timeDifferenceInSeconds / 60)
	const timeDifferenceInHours = Math.floor(timeDifferenceInMinutes / 60)
	const timeDifferenceInDays = Math.floor(timeDifferenceInHours / 24)

	if (timeDifferenceInDays > 1) {
		return createdAtDate.toLocaleDateString("tr", { month: "short", day: "numeric" })
	} else if (timeDifferenceInDays === 1) {
		return "1g"
	} else if (timeDifferenceInHours >= 1) {
		return `${timeDifferenceInHours}s`
	} else if (timeDifferenceInMinutes >= 1) {
		return `${timeDifferenceInMinutes}d`
	} else {
		return "az önce"
	}
}

export const formatMemberSinceDate = (createdAt) => {
	const date = new Date(createdAt)
	const months = [
		"Ocak",
		"Şubat",
		"Mart",
		"Nisan",
		"Mayıs",
		"Haziran",
		"Temmuz",
		"Ağustos",
		"Eylül",
		"Ekim",
		"Kasım",
		"Aralık"
	]
	const month = months[date.getMonth()]
	const year = date.getFullYear()
	return `${month} ${year} tarihinde katıldı`
}