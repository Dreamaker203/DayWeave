import { describe, expect, it } from "vitest";

import { EVENT_BLOCK } from "../src/blocks/event";
import { MarkdownService } from "../src/core/markdown-service";

describe("MarkdownService", () => {
	const service = new MarkdownService();

	it("creates the minimal DayWeave daily note", () => {
		expect(service.createDailyNote("2026-08-16")).toBe(
			[
				"---",
				"date: 2026-08-16",
				"dayweave: true",
				"---",
				"# 2026-08-16",
				"> Weave your days into a life.",
				""
			].join("\n")
		);
	});

	it("creates a missing section on demand", () => {
		const original = "# 2026-08-16\n\nSome user content.\n";
		const result = service.appendToSection(
			original,
			"## ✨ Events",
			"### First event"
		);

		expect(result).toBe(
			"# 2026-08-16\n\nSome user content.\n\n## ✨ Events\n\n### First event\n"
		);
	});

	it("inserts another entry before the next section", () => {
		const original = [
			"# 2026-08-16",
			"",
			"## ✨ Events",
			"",
			"### First event",
			"",
			"## 👥 People",
			"",
			"### [[王XX]]",
			""
		].join("\n");

		const result = service.appendToSection(
			original,
			"## ✨ Events",
			"### Second event"
		);

		expect(result).toContain(
			"### First event\n\n### Second event\n\n## 👥 People"
		);
		expect(result.match(/^## ✨ Events$/gm)).toHaveLength(1);
	});

	it("supports repeated entries and preserves Chinese Markdown", () => {
		const block = "### 中文标题 [链接]\n\n正文包含 [[双链]]、*强调* 与 # 符号";
		const first = service.appendToSection("", "## ✨ Events", block);
		const second = service.appendToSection(first, "## ✨ Events", block);

		expect(second.match(/### 中文标题 \[链接\]/g)).toHaveLength(2);
		expect(second).toContain("正文包含 [[双链]]、*强调* 与 # 符号");
	});

	it("creates a person note with first-met and interaction sections", () => {
		const result = service.createPersonNote(
			"王XX",
			"2026-08-16",
			"[[2026-08-16]]"
		);

		expect(result).toContain("# 王XX\n\n## Basic Info");
		expect(result).toContain("## First Met\n2026-08-16");
		expect(result).toContain("## Interactions\n- [[2026-08-16]]");
		expect(result).toContain("## Notes\n");
	});

	it("appends a unique interaction without duplicating an existing line", () => {
		const original = "# 王XX\n\n## Notes\n保留内容。\n";
		const first = service.appendUniqueLineToSection(
			original,
			"## Interactions",
			"- [[2026-08-16]]"
		);
		const second = service.appendUniqueLineToSection(
			first,
			"## Interactions",
			"- [[2026-08-16]]"
		);

		expect(second).toContain("## Notes\n保留内容。");
		expect(second.match(/- \[\[2026-08-16\]\]/g)).toHaveLength(1);
	});
});

describe("Event block", () => {
	it("renders populated fields and omits empty optional fields", () => {
		const result = EVENT_BLOCK.render({
			title: "项目第一次\n获得认可",
			whatHappened: "领导认可了第一版方案。",
			whyItMatters: "",
			feeling: false,
			takeaway: "继续验证真实需求。"
		});

		expect(result).toBe(
			[
				"### 项目第一次 获得认可",
				"**发生了什么**\n\n领导认可了第一版方案。",
				"**带来的启发**\n\n继续验证真实需求。"
			].join("\n\n")
		);
		expect(result).not.toContain("为什么值得记录");
	});

	it("creates a concise heading from the core answer when no title is provided", () => {
		const result = EVENT_BLOCK.render({
			title: "",
			whatHappened: "和团队完成了第一次真实用户访谈。\n大家发现原来的假设并不成立。"
		});

		expect(result).toContain(
			"### 和团队完成了第一次真实用户访谈。 大家发现原来的假设并不成立。"
		);
	});
});
