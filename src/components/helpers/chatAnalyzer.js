// Helper functions for analyzing chat data
import { formatDate } from "./dateHelpers";

// Analyze chat data for last 7 days
export const analyzeChat = (messages, userJoinDates) => {
	const today = new Date();
	today.setHours(0, 0, 0, 0);

	const sevenDaysAgo = new Date(today);
	sevenDaysAgo.setDate(today.getDate() - 6);

	// Initialize daily stats
	const dailyStats = new Map();
	for (let i = 0; i < 7; i++) {
		const date = new Date(sevenDaysAgo);
		date.setDate(sevenDaysAgo.getDate() + i);
		const dateStr = formatDate(date);
		dailyStats.set(dateStr, {
			date: dateStr,
			displayDate: `${date.getDate()}/${date.getMonth() + 1}`,
			activeUsers: new Set(),
			newUsers: new Set(),
		});
	}

	// Track user activity
	const userActivityDays = new Map();

	// Process messages
	for (let i = 0; i < messages.length; i++) {
		const msg = messages[i];
		const dateStr = formatDate(msg.date);

		if (dailyStats.has(dateStr) && !msg.isSystemMessage) {
			dailyStats.get(dateStr).activeUsers.add(msg.user);

			if (!userActivityDays.has(msg.user)) {
				userActivityDays.set(msg.user, new Set());
			}
			userActivityDays.get(msg.user).add(dateStr);
		}
	}

	// Process new user joins
	userJoinDates.forEach((joinDate, user) => {
		const dateStr = formatDate(joinDate);
		if (dailyStats.has(dateStr)) {
			dailyStats.get(dateStr).newUsers.add(user);
		}
	});

	// Convert to chart data
	const chartData = [];
	dailyStats.forEach(stat => {
		chartData.push({
			date: stat.displayDate,
			fullDate: stat.date,
			activeUsers: stat.activeUsers.size,
			newUsers: stat.newUsers.size,
		});
	});

	// Find users active 4+ days
	const frequentUsers = [];
	userActivityDays.forEach((days, user) => {
		if (days.size >= 4) {
			frequentUsers.push({
				user: user,
				activeDays: days.size,
			});
		}
	});

	frequentUsers.sort((a, b) => b.activeDays - a.activeDays);

	// Calculate stats
	const totalUsers = userJoinDates.size;
	const totalMessages = messages.filter(m => !m.isSystemMessage).length;
	const avgMessagesPerDay = (totalMessages / 7).toFixed(1);

	return {
		chartData,
		frequentUsers,
		stats: {
			totalUsers,
			totalMessages,
			avgMessagesPerDay,
		},
	};
};