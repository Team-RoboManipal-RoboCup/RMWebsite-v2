import "mocha";

import * as assert from "assert";

import { ContactSchema } from "../src/lib/contactSchema";
import { escapeHtml, getSafeEmail, getSafeHttpUrl, stripControlChars } from "../src/lib/security";

describe("security helpers", (): void => {
	it("escapes HTML special characters to prevent email HTML injection", (): void => {
		const raw = `<script>alert("xss")</script> & 'test'`;
		assert.strictEqual(escapeHtml(raw), "&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt; &amp; &#39;test&#39;");
	});

	it("strips CRLF and control characters", (): void => {
		assert.strictEqual(stripControlChars("Alice\r\nBcc: evil@example.com"), "Alice  Bcc: evil@example.com");
	});

	it("accepts valid http/https URLs and auto-prepends https:// when omitted", (): void => {
		assert.strictEqual(
			getSafeHttpUrl("https://linkedin.com/in/robomanipal"),
			"https://linkedin.com/in/robomanipal"
		);
		assert.strictEqual(getSafeHttpUrl("http://example.com/project"), "http://example.com/project");
		assert.strictEqual(getSafeHttpUrl("linkedin.com/in/robomanipal"), "https://linkedin.com/in/robomanipal");
		assert.strictEqual(getSafeHttpUrl("www.github.com/teamrobomanipal"), "https://www.github.com/teamrobomanipal");
	});

	it("rejects dangerous or malformed URLs", (): void => {
		assert.strictEqual(getSafeHttpUrl("javascript:alert(1)"), null);
		assert.strictEqual(getSafeHttpUrl("data:text/html,<script>alert(1)</script>"), null);
		assert.strictEqual(getSafeHttpUrl("//evil.com"), null);
		assert.strictEqual(getSafeHttpUrl("not a url"), null);
		assert.strictEqual(getSafeHttpUrl(""), null);
	});

	it("validates email addresses safely", (): void => {
		assert.strictEqual(getSafeEmail("  user@robomanipal.com "), "user@robomanipal.com");
		assert.strictEqual(getSafeEmail("invalid-email"), null);
		assert.strictEqual(getSafeEmail("user\n@robomanipal.com"), null);
	});

	it("validates ContactSchema and trims inputs", (): void => {
		const valid = ContactSchema.safeParse({
			firstName: "  Ada ",
			lastName: " Lovelace ",
			email: " ada@example.com ",
			message: "Hello RoboManipal team!",
		});
		assert.strictEqual(valid.success, true);
		if (valid.success) {
			assert.strictEqual(valid.data.firstName, "Ada");
			assert.strictEqual(valid.data.email, "ada@example.com");
		}
	});
});
