import { describe, expect, it } from "vitest";

import { PEOPLE_BLOCK } from "../src/blocks/people";
import type { JournalCaptureContext } from "../src/core/journal-service";
import { MarkdownService } from "../src/core/markdown-service";
import { PeopleService } from "../src/services/people-service";
import { DEFAULT_SETTINGS } from "../src/settings/settings";
import {
	createDailyNoteLink,
	createPersonIdentity,
	formatTags
} from "../src/utils/person-identity";

class MemoryTextFileStore {
	readonly files = new Map<string, string>();
	writes = 0;

	async updateOrCreateTextFile(
		path: string,
		initialContent: string,
		transform: (content: string) => string
	): Promise<void> {
		this.writes += 1;
		const content = this.files.get(path) ?? initialContent;
		this.files.set(path, transform(content));
	}
}

describe("People identity", () => {
	it("preserves Chinese names and sanitizes unsafe filenames", () => {
		expect(createPersonIdentity("王XX")).toEqual({
			displayName: "王XX",
			fileName: "王XX",
			wikiLink: "[[王XX]]"
		});
		expect(createPersonIdentity("王/李|导师")).toEqual({
			displayName: "王/李|导师",
			fileName: "王-李-导师",
			wikiLink: "[[王-李-导师|王/李¦导师]]"
		});
		expect(createPersonIdentity("CON.txt").fileName).toBe("_CON.txt");
	});

	it("normalizes and deduplicates comma-separated tags", () => {
		expect(formatTags("朋友, 工作 伙伴, #朋友")).toBe(
			"#朋友 #工作-伙伴"
		);
	});

	it("uses a path-qualified link when the filename is customized", () => {
		expect(createDailyNoteLink("Archive/2026.08.16.md", "2026-08-16")).toBe(
			"[[Archive/2026.08.16|2026-08-16]]"
		);
	});
});

describe("People block", () => {
	it("renders a linked person entry and optional tags", () => {
		const result = PEOPLE_BLOCK.render({
			name: "王XX",
			context: "培训班经验分享",
			impression: "",
			learned: "表达要从听众问题出发。",
			followUp: "值得保持联系。",
			tags: "朋友, 导师"
		});

		expect(result).toContain("### [[王XX]]");
		expect(result).toContain("**认识场景**\n\n培训班经验分享");
		expect(result).toContain("**Tags**\n\n#朋友 #导师");
		expect(result).not.toContain("第一印象");
	});
});

describe("PeopleService", () => {
	it("creates one person page and deduplicates the same interaction", async () => {
		const store = new MemoryTextFileStore();
		const service = new PeopleService(store, new MarkdownService());
		const context = createContext();

		await service.recordInteraction(context);
		await service.recordInteraction(context);

		const content = store.files.get("People/王XX.md") ?? "";
		expect(content).toContain("# 王XX");
		expect(content).toContain("## First Met\n2026-08-16");
		expect(content.match(/- \[\[2026-08-16\]\]/g)).toHaveLength(1);
	});

	it("adds a later interaction while preserving the original First Met date", async () => {
		const store = new MemoryTextFileStore();
		const service = new PeopleService(store, new MarkdownService());
		await service.recordInteraction(createContext());

		const laterContext = createContext();
		laterContext.dailyNotePath = "Daily/2026-08-17.md";
		laterContext.isoDate = "2026-08-17";
		await service.recordInteraction(laterContext);

		const content = store.files.get("People/王XX.md") ?? "";
		expect(content).toContain("## First Met\n2026-08-16");
		expect(content).toContain("- [[2026-08-16]]");
		expect(content).toContain("- [[2026-08-17]]");
	});

	it("preserves an existing page and adds a missing Interactions section", async () => {
		const store = new MemoryTextFileStore();
		store.files.set("People/王XX.md", "# 用户已有页面\n\n不要覆盖。\n");
		const service = new PeopleService(store, new MarkdownService());

		await service.recordInteraction(createContext());

		const content = store.files.get("People/王XX.md") ?? "";
		expect(content).toContain("# 用户已有页面\n\n不要覆盖。");
		expect(content).toContain("## Interactions\n\n- [[2026-08-16]]");
	});

	it("does not touch the People folder when automatic creation is disabled", async () => {
		const store = new MemoryTextFileStore();
		const service = new PeopleService(store, new MarkdownService());
		const context = createContext();
		context.settings.autoCreatePeopleNotes = false;

		await service.recordInteraction(context);

		expect(store.writes).toBe(0);
		expect(store.files.size).toBe(0);
	});

	it("honors custom People and Daily Note paths", async () => {
		const store = new MemoryTextFileStore();
		const service = new PeopleService(store, new MarkdownService());
		const context = createContext();
		context.data = { name: "王/李|导师" };
		context.settings.peopleFolder = "Contacts/Mentors";
		context.dailyNotePath = "Archive/2026.08.16.md";

		await service.recordInteraction(context);

		const content = store.files.get("Contacts/Mentors/王-李-导师.md") ?? "";
		expect(content).toContain("# 王/李|导师");
		expect(content).toContain("- [[Archive/2026.08.16|2026-08-16]]");
	});
});

function createContext(): JournalCaptureContext {
	return {
		data: { name: "王XX" },
		settings: { ...DEFAULT_SETTINGS },
		dailyNotePath: "Daily/2026-08-16.md",
		isoDate: "2026-08-16"
	};
}
