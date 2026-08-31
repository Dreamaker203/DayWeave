import type {
	JournalBlockData,
	JournalBlockDefinition,
	JournalFieldDefinition
} from "../core/block";
import { createPersonIdentity, formatTags } from "../utils/person-identity";
import { appendLabeledField, readTextField } from "./block-rendering";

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
		const identity = createPersonIdentity(readTextField(data, "name"));
		const sections: string[] = [`### ${identity.wikiLink}`];

		appendLabeledField(sections, "认识场景", readTextField(data, "context"));
		appendLabeledField(sections, "第一印象", readTextField(data, "impression"));
		appendLabeledField(
			sections,
			"从 Ta 身上学到",
			readTextField(data, "learned")
		);
		appendLabeledField(sections, "后续", readTextField(data, "followUp"));

		const tags = formatTags(readTextField(data, "tags"));
		appendLabeledField(sections, "Tags", tags);

		return sections.join("\n\n");
	}
};
