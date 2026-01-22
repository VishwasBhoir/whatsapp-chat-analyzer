// Helper functions for date parsing and formatting

// Parse date from WhatsApp export format
export const parseDate = dateStr => {
	try {
		const parts = dateStr.split("/");
		if (parts.length !== 3) return null;

		let month, day, year;

		// Handle MM/DD/YYYY or DD/MM/YYYY
		if (parseInt(parts[0]) <= 12) {
			month = parts[0];
			day = parts[1];
			year = parts[2];
		} else {
			day = parts[0];
			month = parts[1];
			year = parts[2];
		}

		// Handle 2-digit years
		if (year.length === 2) {
			year = parseInt(year) > 50 ? `19${year}` : `20${year}`;
		}

		const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
		return isNaN(date.getTime()) ? null : date;
	} catch (e) {
		return null;
	}
};

// Format date as YYYY-MM-DD
export const formatDate = date => {
	const year = date.getFullYear();
	const month = String(date.getMonth() + 1).padStart(2, "0");
	const day = String(date.getDate()).padStart(2, "0");
	return `${year}-${month}-${day}`;
};