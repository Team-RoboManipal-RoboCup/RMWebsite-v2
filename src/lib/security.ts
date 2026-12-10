const HTML_ESCAPE_MAP: Record<string, string> = {
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	'"': "&quot;",
	"'": "&#39;",
};

export function escapeHtml(value: string): string {
	return value.replace(/[&<>"']/g, (char) => HTML_ESCAPE_MAP[char]);
}

export function stripControlChars(value: string): string {
	// eslint-disable-next-line no-control-regex
	return value.replace(/[\u0000-\u001F\u007F]/g, " ").trim();
}

export function getSafeHttpUrl(rawUrl: string | undefined | null): string | null {
	if (!rawUrl) return null;
	const trimmed = stripControlChars(rawUrl);
	if (!trimmed || /\s/.test(trimmed)) return null;

	// Reject protocol-relative URLs or relative paths that aren't external links
	if (trimmed.startsWith("//") || trimmed.startsWith("/") || trimmed.startsWith("#")) {
		return null;
	}

	const hasScheme = /^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed);
	let candidate = trimmed;

	if (!hasScheme) {
		// Auto-prepend https:// when an editor omits the protocol (e.g. "linkedin.com/in/user")
		if (!trimmed.includes(".")) return null;
		candidate = `https://${trimmed}`;
	}

	try {
		const parsed = new URL(candidate);
		if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
			return null;
		}
		if (!parsed.hostname) return null;
		return parsed.toString();
	} catch {
		return null;
	}
}

export function getSafeEmail(rawEmail: string | undefined | null): string | null {
	if (!rawEmail) return null;
	const cleaned = stripControlChars(rawEmail);
	if (!cleaned || cleaned.length > 254) return null;
	const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
	return emailRegex.test(cleaned) ? cleaned : null;
}
