import type {
	JournalBlockData,
	JournalBlockDefinition,
	JournalFieldDefinition
} from "../core/block";
import {
	appendLabeledField,
	createEntryHeading,
	readTextField
} from "./block-rendering";

const EVENT_FIELDS: readonly JournalFieldDefinition[] = [
	{
		id: "whatHappened",
		label: "发生了什么",
		type: "textarea",
		prompt: "今天发生了什么，值得未来的你重新看到？",
		placeholder: "用几句话还原事情本身……",
		required: true,
		rows: 4
	},
	{
		id: "whyItMatters",
		label: "为什么值得记录",
		type: "textarea",
		prompt: "为什么这件事值得被记住？",
		placeholder: "未来的你为什么会想重新看到它？",
		rows: 3
	},
	{
		id: "feeling",
		label: "我的感受",
		type: "textarea",
		prompt: "回到当时，你最真实的感受是什么？",
		placeholder: "当时真实的感受是什么？",
		rows: 3
	},
	{
		id: "takeaway",
		label: "带来的启发",
		type: "textarea",
		prompt: "这件事为你留下了什么？",
		placeholder: "这件事留下了什么启发？",
		rows: 3
	},
	{
		id: "title",
		label: "标题",
		type: "text",
		prompt: "最后，要给这件事起一个名字吗？",
		placeholder: "例如：项目第一次获得领导认可"
	}
];

export const EVENT_BLOCK: JournalBlockDefinition = {
	id: "event",
	name: "Event",
	icon: "sparkles",
	description: "An important moment worth remembering.",
	sectionHeading: "## ✨ Events",
	capture: { primaryFieldId: "whatHappened" },
	fields: EVENT_FIELDS,
	render(data: JournalBlockData): string {
		const title = createEntryHeading(
			readTextField(data, "title"),
			readTextField(data, "whatHappened"),
			"值得记住的一件事"
		);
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
