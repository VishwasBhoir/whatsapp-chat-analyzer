import React, { useState } from "react";
import { Upload, Users, MessageSquare, TrendingUp } from "lucide-react";
import {
	BarChart,
	Bar,
	XAxis,
	YAxis,
	CartesianGrid,
	Tooltip,
	Legend,
	ResponsiveContainer,
} from "recharts";
import { parseDate, formatDate } from "./helpers/dateHelpers";
import { parseWhatsAppChat } from "./helpers/chatParser";
import { analyzeChat } from "./helpers/chatAnalyzer";

const WhatsAppChatAnalyzer = () => {
	const [analysisData, setAnalysisData] = useState(null);
	const [error, setError] = useState(null);
	const [loading, setLoading] = useState(false);

	const handleFileUpload = e => {
		const file = e.target.files[0];
		if (!file) return;

		setLoading(true);
		const reader = new FileReader();

		reader.onload = event => {
			try {
				const text = event.target.result;

				if (!text.trim()) {
					throw new Error("File is empty");
				}

				const parsed = parseWhatsAppChat(text);

				if (parsed.messages.length === 0) {
					throw new Error(
						"No valid messages found. Please ensure the file is a WhatsApp chat export.",
					);
				}

				const analysis = analyzeChat(parsed.messages, parsed.userJoinDates);
				setAnalysisData(analysis);
				setError(null);
			} catch (err) {
				setError(err.message || "Failed to parse chat file");
				setAnalysisData(null);
			} finally {
				setLoading(false);
			}
		};

		reader.onerror = () => {
			setError("Failed to read file");
			setLoading(false);
		};

		reader.readAsText(file);
	};

	return (
		<div className="min-h-screen bg-gradient-to-br from-purple-600 to-purple-900 py-10 px-4">
			<div className="max-w-6xl mx-auto">
				{/* Header */}
				<div className="text-center mb-10">
					<h1 className="text-5xl font-bold text-white mb-3 drop-shadow-lg">
						WhatsApp Chat Analyzer
					</h1>
					<p className="text-white text-lg">
						Upload your exported WhatsApp chat to analyze activity patterns
					</p>
				</div>

				{/* Upload Section */}
				<div className="bg-white rounded-2xl p-10 shadow-2xl mb-8">
					<label className="flex flex-col items-center p-10 border-4 border-dashed border-purple-600 rounded-xl bg-purple-50 cursor-pointer hover:bg-purple-100 transition-all duration-300">
						<Upload size={48} className="text-purple-600 mb-4" />
						<span className="text-lg font-semibold text-gray-800 mb-2">
							Choose WhatsApp Chat File
						</span>
						<span className="text-sm text-gray-600">
							Export your chat as .txt from WhatsApp
						</span>
						<input
							type="file"
							accept=".txt"
							onChange={handleFileUpload}
							className="hidden"
						/>
					</label>

					{loading && (
						<div className="text-center mt-5 text-purple-600 text-base">
							Processing chat file...
						</div>
					)}

					{error && (
						<div className="mt-5 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
							<strong>Error:</strong> {error}
						</div>
					)}
				</div>

				{analysisData && (
					<>
						{/* Summary Cards */}
						<div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
							<div className="bg-white rounded-xl p-6 shadow-lg">
								<div className="flex items-center mb-3">
									<Users size={24} className="text-purple-600 mr-3" />
									<span className="text-sm text-gray-600 font-semibold">
										Total Users
									</span>
								</div>
								<div className="text-4xl font-bold text-gray-800">
									{analysisData.stats.totalUsers}
								</div>
							</div>

							<div className="bg-white rounded-xl p-6 shadow-lg">
								<div className="flex items-center mb-3">
									<MessageSquare size={24} className="text-purple-600 mr-3" />
									<span className="text-sm text-gray-600 font-semibold">
										Total Messages
									</span>
								</div>
								<div className="text-4xl font-bold text-gray-800">
									{analysisData.stats.totalMessages}
								</div>
							</div>

							<div className="bg-white rounded-xl p-6 shadow-lg">
								<div className="flex items-center mb-3">
									<TrendingUp size={24} className="text-purple-600 mr-3" />
									<span className="text-sm text-gray-600 font-semibold">
										Avg. Messages/Day
									</span>
								</div>
								<div className="text-4xl font-bold text-gray-800">
									{analysisData.stats.avgMessagesPerDay}
								</div>
							</div>
						</div>

						{/* Chart */}
						<div className="bg-white rounded-2xl p-8 shadow-2xl mb-8">
							<h2 className="text-2xl font-bold mb-6 text-gray-800">
								Daily Activity - Last 7 Days
							</h2>
							<ResponsiveContainer width="100%" height={400}>
								<BarChart data={analysisData.chartData}>
									<CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
									<XAxis
										dataKey="date"
										tick={{ fill: "#666", fontSize: 12 }}
										label={{
											value: "Date",
											position: "insideBottom",
											offset: -10,
											style: { fill: "#666" },
										}}
									/>
									<YAxis
										tick={{ fill: "#666", fontSize: 12 }}
										label={{
											value: "Number of Users",
											angle: -90,
											position: "insideLeft",
											style: { fill: "#666" },
										}}
									/>
									<Tooltip
										contentStyle={{
											background: "white",
											border: "1px solid #ddd",
											borderRadius: "8px",
											boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
										}}
									/>
									<Legend wrapperStyle={{ paddingTop: "20px" }} />
									<Bar
										dataKey="activeUsers"
										fill="#667eea"
										name="Active Users"
										radius={[8, 8, 0, 0]}
									/>
									<Bar
										dataKey="newUsers"
										fill="#f59e0b"
										name="New Users"
										radius={[8, 8, 0, 0]}
									/>
								</BarChart>
							</ResponsiveContainer>
						</div>

						{/* Frequent Users */}
						<div className="bg-white rounded-2xl p-8 shadow-2xl">
							<h2 className="text-2xl font-bold mb-5 text-gray-800">
								Highly Active Users (4+ Days Active)
							</h2>
							{analysisData.frequentUsers.length > 0 ? (
								<div className="space-y-3">
									{analysisData.frequentUsers.map((user, idx) => (
										<div
											key={idx}
											className={`flex justify-between items-center p-4 rounded-lg border border-gray-200 ${
												idx % 2 === 0 ? "bg-purple-50" : "bg-white"
											}`}
										>
											<div className="flex items-center">
												<div className="w-10 h-10 rounded-full bg-purple-600 text-white flex items-center justify-center font-bold mr-4">
													{user.user.charAt(0).toUpperCase()}
												</div>
												<span className="text-base font-semibold text-gray-800">
													{user.user}
												</span>
											</div>
											<div className="bg-purple-600 text-white px-4 py-1.5 rounded-full text-sm font-semibold">
												{user.activeDays}{" "}
												{user.activeDays === 1 ? "day" : "days"}
											</div>
										</div>
									))}
								</div>
							) : (
								<p className="text-gray-600 text-base text-center py-5">
									No users were active for 4 or more days in the last week.
								</p>
							)}
						</div>
					</>
				)}

				{/* Instructions */}
				{!analysisData && !loading && (
					<div className="bg-white rounded-2xl p-8 shadow-2xl">
						<h3 className="text-xl font-bold mb-4 text-gray-800">
							How to Export WhatsApp Chat
						</h3>
						<ol className="text-gray-700 text-base leading-relaxed pl-5 space-y-2">
							<li>1. Open the WhatsApp group chat you want to analyze</li>
							<li>2. Tap on the group name at the top</li>
							<li>3. Scroll down and select "Export Chat"</li>
							<li>4. Choose "Without Media"</li>
							<li>5. Save or share the .txt file</li>
							<li>6. Upload the file here</li>
						</ol>
					</div>
				)}
			</div>
		</div>
	);
};

export default WhatsAppChatAnalyzer;
