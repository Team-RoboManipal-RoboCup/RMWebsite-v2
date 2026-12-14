export default {
	name: "heroMedia",
	title: "Hero Media",
	type: "document",
	description: "Controls the background video and poster image shown on the Home page hero",
	fields: [
		{
			name: "video",
			title: "Hero Background Video",
			description: "Upload an H.264 MP4 or WebM video loop (recommended: compressed 1080p MP4 with faststart)",
			type: "file",
			options: {
				accept: "video/mp4,video/webm",
			},
		},
		{
			name: "poster",
			title: "Hero Poster Image",
			description: "Still studio frame shown immediately while the video buffers",
			type: "image",
			options: {
				hotspot: true,
			},
		},
		{
			name: "reelLabel",
			title: "Reel Label",
			description: "Optional mono label displayed next to the Pause/Play toggle (e.g. KARMA // 6-DOF REEL)",
			type: "string",
		},
	],
};
