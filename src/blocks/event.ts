import type {
	JournalBlockData,
	JournalBlockDefinition,
	JournalFieldDefinition
} from "../core/block";
import {
	appendLabeledField,
	normalizeHeadingText,
	readTextField
} from "./block-rendering";

const EVENT_FIELDS: readonly JournalFieldDefinition[] = [
	{
		id: "title",
		label: "标题",
		type: "text",
		placeholder: "发生了什么重要的事？",
		required: true
	},
	{
		id: "whatHappened",
		label: "发生了什么",
		type: "textarea",
		placeholder: "用几句话还原事情本身……",
		rows: 4
	},
	{
		id: "whyItMatters",
		label: "为什么值得记录",
		type: "textarea",
		placeholder: "未来的你为什么会想重新看到它？",
		rows: 3
	},
	{
		id: "feeling",
		label: "我的感受",
		type: "textarea",
		placeholder: "当时真实的感受是什么？",
		rows: 3
	},
	{
		id: "takeaway",
		label: "带来的启发",
		type: "textarea",
		placeholder: "这件事留下了什么启发？",
		rows: 3
	}
];

export const EVENT_BLOCK: JournalBlockDefinition = {
	id: "event",
	name: "Event",
	icon: "sparkles",
	description: "An important moment worth remembering.",
	sectionHeading: "## ✨ Events",
	fields: EVENT_FIELDS,
	render(data: JournalBlockData): string {
		const title = normalizeHeadingText(readTextField(data, "title"));
		const sections: string[] = [`### ${title}`];

		appendLabeledField(
			sections,
			"发生了什么",
			readTextField(data, "whatHappened")
		);
		appendLabeledField(
			sections,
			"为什么值得记录",
			readTextField(data, "whyItMatters")
		);
		appendLabeledField(sections, "我的感受", readTextField(data, "feeling"));
		appendLabeledField(
			sections,
			"带来的启发",
			readTextField(data, "takeaway")
		);

		return sections.join("\n\n");
	}
};
