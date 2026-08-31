import { describe, expect, it } from "vitest";

import { EVENT_BLOCK } from "../src/blocks/event";
import { CaptureSession } from "../src/modals/capture-session";

describe("CaptureSession", () => {
	it("starts with the declared core question and enables a quick save", () => {
		const session = new CaptureSession(EVENT_BLOCK);

		expect(session.currentField.id).toBe("whatHappened");
		expect(session.canSave).toBe(false);
		expect(session.canContinue).toBe(false);

		session.setCurrentValue("完成了第一次真实用户访谈。");

		expect(session.canSave).toBe(true);
		expect(session.canContinue).toBe(true);
		expect(session.getData().whatHappened).toBe(
			"完成了第一次真实用户访谈。"
		);
	});

	it("reveals one optional question at a time and preserves answers", () => {
		const session = new CaptureSession(EVENT_BLOCK);
		session.setCurrentValue("完成了第一次真实用户访谈。");

		expect(session.advance()).toBe(true);
		expect(session.currentField.id).toBe("whyItMatters");
		session.setCurrentValue("它推翻了我们原来的假设。");
		expect(session.advance()).toBe(true);
		expect(session.currentField.id).toBe("feeling");

		expect(session.back()).toBe(true);
		expect(session.currentField.id).toBe("whyItMatters");
		expect(session.currentValue).toBe("它推翻了我们原来的假设。");
	});

	it("allows optional questions to be skipped without losing the core answer", () => {
		const session = new CaptureSession(EVENT_BLOCK);
		session.setCurrentValue("今天发布了第一个版本。");
		session.advance();
		session.setCurrentValue("这是从想法走向真实使用的第一步。");

		expect(session.skip()).toBe(true);
		expect(session.currentField.id).toBe("feeling");
		expect(session.getData()).toMatchObject({
			whatHappened: "今天发布了第一个版本。",
			whyItMatters: ""
		});
	});

	it("does not skip or advance past an unanswered required question", () => {
		const session = new CaptureSession(EVENT_BLOCK);

		expect(session.skip()).toBe(false);
		expect(session.advance()).toBe(false);
		expect(session.currentField.id).toBe("whatHappened");
	});
});
