import { describe, expect, it, vi } from "vitest";

import { EVENT_BLOCK } from "../src/blocks/event";
import { PEOPLE_BLOCK } from "../src/blocks/people";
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

	it("rejects a definition whose primary capture field does not exist", () => {
		const registry = new BlockRegistry();

		expect(() =>
			registry.register({
				...EVENT_BLOCK,
				id: "broken-event",
				capture: { primaryFieldId: "missing" }
			})
		).toThrow(/unknown primary field/);
	});
});

describe("JournalService", () => {
	it("validates required fields outside the UI", async () => {
		const registry = new BlockRegistry();
		registry.register(EVENT_BLOCK);
		const appendBlock = vi.fn(async () => ({
			path: "Daily/2026-08-16.md",
			isoDate: "2026-08-16"
		}));
		const service = new JournalService(registry, { appendBlock });

		await expect(
			service.capture("event", { whatHappened: "  " }, { ...DEFAULT_SETTINGS })
		).rejects.toThrow("Required field is missing: 发生了什么");
		expect(appendBlock).not.toHaveBeenCalled();
	});

	it("renders and forwards a valid block without type branching", async () => {
		const registry = new BlockRegistry();
		registry.register(EVENT_BLOCK);
		const appendBlock = vi.fn(async () => ({
			path: "Daily/2026-08-16.md",
			isoDate: "2026-08-16"
		}));
		const service = new JournalService(registry, { appendBlock });

		const result = await service.capture(
			"event",
			{ whatHappened: "第一次记录" },
			{ ...DEFAULT_SETTINGS }
		);

		expect(result).toEqual({
			dailyNotePath: "Daily/2026-08-16.md",
			isoDate: "2026-08-16",
			warnings: []
		});
		expect(appendBlock).toHaveBeenCalledWith(
			"## ✨ Events",
			"### 第一次记录\n\n**发生了什么**\n\n第一次记录",
			{ ...DEFAULT_SETTINGS }
		);
	});

	it("reports post-processor failures without turning a saved entry into a retry", async () => {
		const registry = new BlockRegistry();
		registry.register(PEOPLE_BLOCK);
		const appendBlock = vi.fn(async () => ({
			path: "Daily/2026-08-16.md",
			isoDate: "2026-08-16"
		}));
		const service = new JournalService(registry, { appendBlock });
		service.registerPostProcessor("people", async () => {
			throw new Error("People folder is blocked");
		});

		const result = await service.capture(
			"people",
			{ name: "王XX" },
			{ ...DEFAULT_SETTINGS }
		);

		expect(result.dailyNotePath).toBe("Daily/2026-08-16.md");
		expect(result.warnings).toEqual([
			"Related note update failed: People folder is blocked"
		]);
	});
});
