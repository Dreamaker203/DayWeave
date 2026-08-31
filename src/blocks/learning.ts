import type {
	JournalBlockData,
	JournalBlockDefinition,
	JournalFieldDefinition
} from "../core/block";
import { createWikiLink } from "../utils/wiki-link";
import { appendLabeledField, readTextField } from "./block-rendering";

const LEARNING_FIELDS: readonly JournalFieldDefinition[] = [
	{
		id: "topic",
		label: "主题",
		type: "text",
		prompt: "今天真正学会了什么？",
		placeholder: "今天真正学会了什么？",
		required: true
	},
	{
		id: "learned",
		label: "今天真正理解了",
		type: "textarea",
		prompt: "如果只留下一句话，你会怎样概括？",
		placeholder: "用一句话说清这次学习的核心收获……",
		rows: 3
	},
	{
		id: "explanation",
		label: "我的理解",
		type: "textarea",
		prompt: "试着用自己的话解释它",
		placeholder: "尝试不用原文，用自己的话解释……",
		rows: 5
	},
	{
		id: "unclear",
		label: "还没弄懂",
		type: "textarea",
		prompt: "还有什么地方没有想明白？",
		placeholder: "哪些边界、细节或问题仍然模糊？",
		rows: 3
	},
	{
		id: "relatedNote",
		label: "相关笔记",
		type: "text",
		prompt: "它和哪篇笔记有关？",
		placeholder: "可选，例如：算法/规则引擎"
	}
];

export const LEARNING_BLOCK: JournalBlockDefinition = {
	id: "learning",
	name: "Learning",
	icon: "book-open",
	description: "Something you truly understood today.",
	sectionHeading: "## 📚 Learning",
	capture: { primaryFieldId: "topic" },
	fields: LEARNING_FIELDS,
	render(data: JournalBlockData): string {
		const sections: string[] = [
			`### ${createWikiLink(readTextField(data, "topic"))}`
		];

		appendLabeledField(
			sections,
			"今天真正理解了",
			readTextField(data, "learned")
		);
		appendLabeledField(
			sections,
			"我的理解",
			readTextField(data, "explanation")
		);
		appendLabeledField(
			sections,
			"还没弄懂",
			readTextField(data, "unclear")
		);

		const relatedNote = readTextField(data, "relatedNote");
		if (relatedNote.length > 0) {
			appendLabeledField(sections, "相关笔记", createWikiLink(relatedNote));
		}

		return sections.join("\n\n");
	}
};
