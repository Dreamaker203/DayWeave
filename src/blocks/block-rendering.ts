import type { JournalBlockData } from "../core/block";

export function readTextField(
	data: JournalBlockData,
	fieldId: string
): string {
	const value = data[fieldId];
	return typeof value === "string" ? value.trim() : "";
}

export function normalizeHeadingText(value: string): string {
	return value.replace(/\s*\r?\n\s*/g, " ").trim();
}

export function appendLabeledField(
	target: string[],
	label: string,
	value: string
): void {
	if (value.length > 0) {
		target.push(`**${label}**\n\n${value}`);
	}
}
