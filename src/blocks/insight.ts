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

const INSIGHT_FIELDS: readonly JournalFieldDefinition[] = [
	{
		id: "title",
		label: "标题",
		type: "text",
		placeholder: "这次认知变化是关于什么？",
		required: true
	},
	{
		id: "realization",
		label: "我突然意识到",
		type: "textarea",
		placeholder: "最核心的新认知是什么？",
		required: true,
		rows: 4
	},
	{
		id: "trigger",
		label: "触发原因",
		type: "textarea",
		placeholder: "什么经历、对话或信息触发了它？",
		rows: 3
	},
	{
		id: "previousBelief",
		label: "过去的想法",
		type: "textarea",
		placeholder: "在此之前，我原本怎样理解这件事？",
		rows: 3
	},
	{
		id: "newBelief",
		label: "现在的理解",
		type: "textarea",
		placeholder: "现在的理解发生了什么变化？",
		rows: 4
	},
	{
		id: "action",
		label: "之后准备怎么做",
		type: "textarea",
		placeholder: "这份新认知会改变什么行动？",
		rows: 3
	}
];

export const INSIGHT_BLOCK: JournalBlockDefinition = {
	id: "insight",
	name: "Insight",
	icon: "brain",
	description: "A meaningful shift in how you see things.",
	sectionHeading: "## 🧠 Insights",
	fields: INSIGHT_FIELDS,
	render(data: JournalBlockData): string {
		const title = normalizeHeadingText(readTextField(data, "title"));
		const sections: string[] = [`### ${title}`];

		appendLabeledField(
			sections,
			"我突然意识到",
			readTextField(data, "realization")
		);
		appendLabeledField(sections, "触发原因", readTextField(data, "trigger"));
		appendLabeledField(
			sections,
			"过去的想法",
			readTextField(data, "previousBelief")
		);
		appendLabeledField(
			sections,
			"现在的理解",
			readTextField(data, "newBelief")
		);
		appendLabeledField(
			sections,
			"之后准备怎么做",
			readTextField(data, "action")
		);

		return sections.join("\n\n");
	}
};
