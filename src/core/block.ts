export type JournalFieldType = "text" | "textarea" | "toggle" | "date";

export type JournalFieldValue = string | boolean;

export type JournalBlockData = Readonly<Record<string, JournalFieldValue>>;

export interface JournalFieldDefinition {
	id: string;
	label: string;
	type: JournalFieldType;
	prompt?: string;
	placeholder?: string;
	description?: string;
	required?: boolean;
	rows?: number;
}

export interface JournalCaptureDefinition {
	primaryFieldId: string;
}

export interface JournalBlockDefinition {
	id: string;
	name: string;
	icon: string;
	description: string;
	sectionHeading: string;
	capture: JournalCaptureDefinition;
	fields: readonly JournalFieldDefinition[];
	render(data: JournalBlockData): string;
}

export function findMissingRequiredField(
	definition: JournalBlockDefinition,
	data: JournalBlockData
): JournalFieldDefinition | undefined {
	return definition.fields.find((field) => {
		if (!field.required) {
			return false;
		}

		const value = data[field.id];
		return typeof value === "string"
			? value.trim().length === 0
			: value === undefined;
	});
}
