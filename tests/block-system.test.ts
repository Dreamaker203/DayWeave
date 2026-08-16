import { describe, expect, it, vi } from "vitest";

import { EVENT_BLOCK } from "../src/blocks/event";
import { BlockRegistry } from "../src/core/block-registry";
import { JournalService } from "../src/core/journal-service";
import { DEFAULT_SETTINGS } from "../src/settings/settings";

describe("BlockRegistry", () => {
	it("registers and resolves a block definition", () => {
		const registry = new BlockRegistry();
		registry.register(EVENT_BLOCK);

		expect(registry.get("event")).toBe(EVENT_BLOCK);
		expect(registry.getAll()).toEqual([EVENT_BLOCK]);
	});

	it("rejects duplicate block ids", () => {
		const registry = new BlockRegistry();
		registry.register(EVENT_BLOCK);

		expect(() => registry.register(EVENT_BLOCK)).toThrow(/already registered/);
	});
});

describe("JournalService", () => {
	it("validates required fields outside the UI", async () => {
		const registry = new BlockRegistry();
		registry.register(EVENT_BLOCK);
		const appendBlock = vi.fn(async () => ({ path: "Daily/2026-08-16.md" }));
		const service = new JournalService(registry, { appendBlock });

		await expect(
			service.capture("event", { title: "  " }, { ...DEFAULT_SETTINGS })
		).rejects.toThrow("Required field is missing: 标题");
		expect(appendBlock).not.toHaveBeenCalled();
	});

	it("renders and forwards a valid block without type branching", async () => {
		const registry = new BlockRegistry();
		registry.register(EVENT_BLOCK);
		const appendBlock = vi.fn(async () => ({ path: "Daily/2026-08-16.md" }));
		const service = new JournalService(registry, { appendBlock });

		const path = await service.capture(
			"event",
			{ title: "第一次记录" },
			{ ...DEFAULT_SETTINGS }
		);

		expect(path).toBe("Daily/2026-08-16.md");
		expect(appendBlock).toHaveBeenCalledWith(
			"## ✨ Events",
			"### 第一次记录",
			{ ...DEFAULT_SETTINGS }
		);
	});
});
