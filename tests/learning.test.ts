import { describe, expect, it } from "vitest";

import { LEARNING_BLOCK } from "../src/blocks/learning";
import { createWikiLink } from "../src/utils/wiki-link";

describe("Wiki links", () => {
	it("wraps plain note names and preserves existing links", () => {
		expect(createWikiLink("Rete Algorithm")).toBe("[[Rete Algorithm]]");
		expect(createWikiLink("[[算法/规则引擎]]")).toBe("[[算法/规则引擎]]");
	});

	it("collapses line breaks so a link cannot break the heading", () => {
		expect(createWikiLink("操作系统\n进程管理")).toBe(
			"[[操作系统 进程管理]]"
		);
	});
});

describe("Learning block", () => {
	it("renders structured learning content and related-note links", () => {
		const result = LEARNING_BLOCK.render({
			topic: "Rete Algorithm",
			learned: "它通过保存中间匹配结果减少重复计算。",
			explanation: "规则变化时，只重新计算受影响的节点。",
			unclear: "大型规则网络的内存代价。",
			relatedNote: "规则引擎"
		});

		expect(result).toBe(
			[
				"### [[Rete Algorithm]]",
				"**今天真正理解了**\n\n它通过保存中间匹配结果减少重复计算。",
				"**我的理解**\n\n规则变化时，只重新计算受影响的节点。",
				"**还没弄懂**\n\n大型规则网络的内存代价。",
				"**相关笔记**\n\n[[规则引擎]]"
			].join("\n\n")
		);
	});

	it("omits empty optional fields", () => {
		const result = LEARNING_BLOCK.render({
			topic: "[[Linux Kernel]]",
			learned: "",
			explanation: "内核通过系统调用为用户程序提供受控入口。",
			unclear: false,
			relatedNote: ""
		});

		expect(result).toBe(
			"### [[Linux Kernel]]\n\n**我的理解**\n\n内核通过系统调用为用户程序提供受控入口。"
		);
	});
});
