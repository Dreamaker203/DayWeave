import type {
	JournalBlockData,
	JournalBlockDefinition,
	JournalFieldDefinition
} from "../core/block";
import { createPersonIdentity, formatTags } from "../utils/person-identity";

const PEOPLE_FIELDS: readonly JournalFieldDefinition[] = [
	{
		id: "name",
		label: "姓名",
		type: "text",
		placeholder: "今天认识或深入交流的人",
		required: true
	},
	{
		id: "context",
		label: "认识场景",
		type: "textarea",
		placeholder: "在哪里、因为什么产生了交流？",
		rows: 3
	},
	{
		id: "impression",
		label: "第一印象",
		type: "textarea",
		placeholder: "Ta 给你的真实感受是什么？",
		rows: 3
	},
	{
		id: "learned",
		label: "从 Ta 身上学到",
		type: "textarea",
		placeholder: "这次交流留下了什么新东西？",
		rows: 3
	},
	{
		id: "followUp",
		label: "后续",
		type: "textarea",
		placeholder: "是否需要联系、感谢或继续交流？",
		rows: 3
	},
	{
		id: "tags",
		label: "Tags",
		type: "text",
		placeholder: "朋友, 工作, 导师"
	}
];

export const PEOPLE_BLOCK: JournalBlockDefinition = {
	id: "people",
	name: "People",
	icon: "users",
	description: "A person or conversation that mattered.",
	sectionHeading: "## 👥 People",
	fields: PEOPLE_FIELDS,
	render(data: JournalBlockData): string {
		const identity = createPersonIdentity(readText(data, "name"));
		const sections: string[] = [`### ${identity.wikiLink}`];

		appendField(sections, "认识场景", readText(data, "context"));
		appendField(sections, "第一印象", readText(data, "impression"));
		appendField(sections, "从 Ta 身上学到", readText(data, "learned"));
		appendField(sections, "后续", readText(data, "followUp"));

		const tags = formatTags(readText(data, "tags"));
		appendField(sections, "Tags", tags);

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
