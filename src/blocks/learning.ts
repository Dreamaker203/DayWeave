import type {
	JournalBlockData,
	JournalBlockDefinition,
	JournalFieldDefinition
} from "../core/block";
import { createWikiLink } from "../utils/wiki-link";

const LEARNING_FIELDS: readonly JournalFieldDefinition[] = [
	{
		id: "topic",
		label: "主题",
		type: "text",
		placeholder: "今天真正学会了什么？",
		required: true
	},
	{
		id: "learned",
		label: "今天真正理解了",
		type: "textarea",
		placeholder: "用一句话说清这次学习的核心收获……",
		rows: 3
	},
	{
		id: "explanation",
		label: "我的理解",
		type: "textarea",
		placeholder: "尝试不用原文，用自己的话解释……",
		rows: 5
	},
	{
		id: "unclear",
		label: "还没弄懂",
		type: "textarea",
		placeholder: "哪些边界、细节或问题仍然模糊？",
		rows: 3
	},
	{
		id: "relatedNote",
		label: "相关笔记",
		type: "text",
		placeholder: "可选，例如：算法/规则引擎"
	}
];

export const LEARNING_BLOCK: JournalBlockDefinition = {
	id: "learning",
	name: "Learning",
	icon: "book-open",
	description: "Something you truly understood today.",
	sectionHeading: "## 📚 Learning",
	fields: LEARNING_FIELDS,
	render(data: JournalBlockData): string {
		const sections: string[] = [
			`### ${createWikiLink(readText(data, "topic"))}`
		];

		appendField(sections, "今天真正理解了", readText(data, "learned"));
		appendField(sections, "我的理解", readText(data, "explanation"));
		appendField(sections, "还没弄懂", readText(data, "unclear"));

		const relatedNote = readText(data, "relatedNote");
		if (relatedNote.length > 0) {
			appendField(sections, "相关笔记", createWikiLink(relatedNote));
		}

		return sections.join("\n\n");
	}
};

function readText(data: JournalBlockData, fieldId: string): string {
	const value = data[fieldId];
	return typeof value === "string" ? value.trim() : "";
}

function appendField(target: string[], label: string, value: string): void {
	if (value.length > 0) {
		target.push(`**${label}**\n\n${value}`);
	}
}
