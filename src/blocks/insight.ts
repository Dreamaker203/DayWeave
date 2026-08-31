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

const INSIGHT_FIELDS: readonly JournalFieldDefinition[] = [
	{
		id: "realization",
		label: "我突然意识到",
		type: "textarea",
		prompt: "此刻，你突然意识到了什么？",
		placeholder: "最核心的新认知是什么？",
		required: true,
		rows: 4
	},
	{
		id: "trigger",
		label: "触发原因",
		type: "textarea",
		prompt: "是什么触发了这份新认知？",
		placeholder: "什么经历、对话或信息触发了它？",
		rows: 3
	},
	{
		id: "previousBelief",
		label: "过去的想法",
		type: "textarea",
		prompt: "在此之前，你原本怎样看待这件事？",
		placeholder: "在此之前，我原本怎样理解这件事？",
		rows: 3
	},
	{
		id: "newBelief",
		label: "现在的理解",
		type: "textarea",
		prompt: "现在，你会怎样重新理解它？",
		placeholder: "现在的理解发生了什么变化？",
		rows: 4
	},
	{
		id: "action",
		label: "之后准备怎么做",
		type: "textarea",
		prompt: "这份认知会改变你的什么行动？",
		placeholder: "这份新认知会改变什么行动？",
		rows: 3
	},
	{
		id: "title",
		label: "标题",
		type: "text",
		prompt: "最后，要给这份新认知起一个名字吗？",
		placeholder: "例如：关于职业发展的一个新认识"
	}
];

export const INSIGHT_BLOCK: JournalBlockDefinition = {
	id: "insight",
	name: "Insight",
	icon: "brain",
	description: "A meaningful shift in how you see things.",
	sectionHeading: "## 🧠 Insights",
	capture: { primaryFieldId: "realization" },
	fields: INSIGHT_FIELDS,
	render(data: JournalBlockData): string {
		const title = createEntryHeading(
			readTextField(data, "title"),
			readTextField(data, "realization"),
			"一份新的认知"
		);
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
