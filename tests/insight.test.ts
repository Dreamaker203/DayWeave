import { describe, expect, it } from "vitest";

import { INSIGHT_BLOCK } from "../src/blocks/insight";
import { findMissingRequiredField } from "../src/core/block";

describe("Insight block", () => {
	it("renders the complete belief-change structure", () => {
		const result = INSIGHT_BLOCK.render({
			title: "关于职业发展的一个新认识",
			realization: "职业选择的关键不是追逐热门方向。",
			trigger: "和一位前辈深入交流。",
			previousBelief: "只要进入增长最快的行业就会有更好发展。",
			newBelief: "长期优势来自能力、兴趣和环境的匹配。",
			action: "用三个真实项目验证自己的长期兴趣。"
		});

		expect(result).toBe(
			[
				"### 关于职业发展的一个新认识",
				"**我突然意识到**\n\n职业选择的关键不是追逐热门方向。",
				"**触发原因**\n\n和一位前辈深入交流。",
				"**过去的想法**\n\n只要进入增长最快的行业就会有更好发展。",
				"**现在的理解**\n\n长期优势来自能力、兴趣和环境的匹配。",
				"**之后准备怎么做**\n\n用三个真实项目验证自己的长期兴趣。"
			].join("\n\n")
		);
	});

	it("omits empty optional fields and keeps headings on one line", () => {
		const result = INSIGHT_BLOCK.render({
			title: "效率与\n注意力",
			realization: "效率问题往往先是注意力问题。",
			trigger: "",
			previousBelief: false,
			newBelief: "",
			action: "每天保留一个无通知时段。"
		});

		expect(result).toBe(
			[
				"### 效率与 注意力",
				"**我突然意识到**\n\n效率问题往往先是注意力问题。",
				"**之后准备怎么做**\n\n每天保留一个无通知时段。"
			].join("\n\n")
		);
	});

	it("requires both a title and the core realization", () => {
		expect(
			findMissingRequiredField(INSIGHT_BLOCK, {
				title: "职业选择",
				realization: "  "
			})?.id
		).toBe("realization");
	});
});
