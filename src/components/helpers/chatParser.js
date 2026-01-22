// Helper functions for parsing WhatsApp chat
import { parseDate } from "./dateHelpers";

// Parse WhatsApp chat file
export const parseWhatsAppChat = text => {
	const lines = text.split("\n");
	const messages = [];
	const userJoinDates = new Map();

	// Regex patterns for different WhatsApp formats
	const patterns = [
		/^\[?(\d{1,2}\/\d{1,2}\/\d{2,4}),?\s+(\d{1,2}:\d{2}:?\d{0,2})\s*(?:AM|PM|am|pm)?\]?\s*-?\s*([^:]+):\s*(.+)$/,
		/^\(?(\d{1,2}\/\d{1,2}\/\d{2,4}),?\s+(\d{1,2}:\d{2}:?\d{0,2})\s*(?:AM|PM|am|pm)?\)?\s*-\s*([^:]+):\s*(.+)$/,
		/^\[?(\d{1,2}\/\d{1,2}\/\d{2,4}),?\s+(\d{1,2}:\d{2}:?\d{0,2})\]?\s*([^:]+):\s*(.+)$/,
	];

	for (let i = 0; i < lines.length; i++) {
		const line = lines[i];
		if (!line.trim()) continue;

		let match = null;
		for (let j = 0; j < patterns.length; j++) {
			match = line.match(patterns[j]);
			if (match) break;
		}

		if (match) {
			const date = match[1];
			const time = match[2];
			const user = match[3];
			const message = match[4];
			const parsedDate = parseDate(date);

			if (parsedDate) {
				const userName = user.trim();

				// Track first message as join date
				if (!userJoinDates.has(userName)) {
					userJoinDates.set(userName, parsedDate);
				}

				const isSystemMsg =
					message.includes("joined using") ||
					message.includes("added") ||
					message.includes("created group");

				messages.push({
					date: parsedDate,
					time: time,
					user: userName,
					message: message.trim(),
					isSystemMessage: isSystemMsg,
				});
			}
		}
	}

	return { messages, userJoinDates };
};