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

export function createEntryHeading(
	preferred: string,
	fallback: string,
	defaultText: string
): string {
	const heading = normalizeHeadingText(preferred || fallback) || defaultText;
	const characters = Array.from(heading);
	return characters.length > 60
		? `${characters.slice(0, 60).join("")}…`
		: heading;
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
