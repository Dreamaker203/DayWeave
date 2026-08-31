import { describe, expect, it } from "vitest";

import {
	createTimelineMarker,
	parseTimelineEntries
} from "../src/core/timeline";
import type { TimelineBlockDescriptor } from "../src/core/timeline";

const DESCRIPTORS: readonly TimelineBlockDescriptor[] = [
	{
		id: "event",
		name: "Event",
		icon: "sparkles",
		sectionHeading: "## ✨ Events"
	},
	{
		id: "people",
		name: "People",
		icon: "users",
		sectionHeading: "## 👥 People"
	},
	{
		id: "learning",
		name: "Learning",
		icon: "book-open",
		sectionHeading: "## 📚 Learning"
	}
];

describe("Today timeline", () => {
	it("creates an invisible standard Markdown time marker", () => {
		expect(createTimelineMarker("09:42")).toBe(
			"<!-- dayweave:time=09:42 -->"
		);
	});

	it("projects grouped Markdown sections into chronological life fragments", () => {
		const content = [
			"# 2026-08-31",
			"",
			"## 👥 People",
			"",
			"<!-- dayweave:time=14:20 -->",
			"### [[王XX]]",
			"",
			"**认识场景**",
			"",
			"午后聊了新的工作方向。",
			"",
			"## 📚 Learning",
			"",
			"<!-- dayweave:time=09:42 -->",
			"### [[Rete Algorithm]]",
			"",
			"**今天真正理解了**",
			"",
			"理解了增量匹配如何减少重复计算。"
		].join("\n");

		const entries = parseTimelineEntries(content, DESCRIPTORS);

		expect(entries).toEqual([
			{
				id: "learning-14",
				blockId: "learning",
				blockName: "Learning",
				icon: "book-open",
				time: "09:42",
				title: "Rete Algorithm",
				excerpt: "理解了增量匹配如何减少重复计算。"
			},
			{
				id: "people-5",
				blockId: "people",
				blockName: "People",
				icon: "users",
				time: "14:20",
				title: "王XX",
				excerpt: "午后聊了新的工作方向。"
			}
		]);
	});

	it("keeps legacy entries visible without inventing a time", () => {
		const content = [
			"## ✨ Events",
			"",
			"### 第一次公开分享",
			"",
			"**发生了什么**",
			"",
			"完成了第一次公开分享。"
		].join("\n");

		expect(parseTimelineEntries(content, DESCRIPTORS)).toEqual([
			{
				id: "event-2",
				blockId: "event",
				blockName: "Event",
				icon: "sparkles",
				time: undefined,
				title: "第一次公开分享",
				excerpt: "完成了第一次公开分享。"
			}
		]);
	});
});
