import { DAYWEAVE_TAGLINE } from "../constants";

export class MarkdownService {
	createDailyNote(date: string): string {
		return [
			"---",
			`date: ${date}`,
			"dayweave: true",
			"---",
			`# ${date}`,
			`> ${DAYWEAVE_TAGLINE}`,
			""
		].join("\n");
	}

	createPersonNote(
		displayName: string,
		firstMetDate: string,
		dailyNoteLink: string
	): string {
		return [
			`# ${displayName}`,
			"",
			"## Basic Info",
			"",
			"## First Met",
			firstMetDate,
			"",
			"## Interactions",
			`- ${dailyNoteLink}`,
			"",
			"## Notes",
			""
		].join("\n");
	}

	appendToSection(content: string, sectionHeading: string, block: string): string {
		const normalizedBlock = block.trim();
		if (normalizedBlock.length === 0) {
			return content;
		}

		const endOfLine = content.includes("\r\n") ? "\r\n" : "\n";
		const lines = content.split(/\r?\n/);
		const sectionIndex = lines.findIndex(
			(line) => line.trimEnd() === sectionHeading
		);

		if (sectionIndex === -1) {
			const existingContent = content.trimEnd();
			const separator = existingContent.length > 0 ? endOfLine.repeat(2) : "";
			return `${existingContent}${separator}${sectionHeading}${endOfLine}${endOfLine}${normalizedBlock}${endOfLine}`;
		}

		const nextSectionIndex = this.findNextSectionIndex(lines, sectionIndex + 1);
		const before = trimTrailingBlankLines(lines.slice(0, nextSectionIndex));
		const after = trimLeadingBlankLines(lines.slice(nextSectionIndex));
		const segments = [before.join(endOfLine), normalizedBlock];

		if (after.length > 0) {
			segments.push(after.join(endOfLine).trimEnd());
		}

		return `${segments.join(endOfLine.repeat(2))}${endOfLine}`;
	}

	appendUniqueLineToSection(
		content: string,
		sectionHeading: string,
		line: string
	): string {
		const lines = content.split(/\r?\n/);
		const sectionIndex = lines.findIndex(
			(existingLine) => existingLine.trimEnd() === sectionHeading
		);

		if (sectionIndex !== -1) {
			const nextSectionIndex = this.findNextSectionIndex(lines, sectionIndex + 1);
			const sectionLines = lines.slice(sectionIndex + 1, nextSectionIndex);
			if (sectionLines.some((existingLine) => existingLine.trim() === line.trim())) {
				return content;
			}
		}

		return this.appendToSection(content, sectionHeading, line);
	}

	private findNextSectionIndex(lines: readonly string[], start: number): number {
		for (let index = start; index < lines.length; index += 1) {
			if (/^#{1,2}(?:\s|$)/.test(lines[index] ?? "")) {
				return index;
			}
		}

		return lines.length;
	}
}

function trimTrailingBlankLines(lines: string[]): string[] {
	while (lines.length > 0 && lines.at(-1)?.trim().length === 0) {
		lines.pop();
	}
	return lines;
}

function trimLeadingBlankLines(lines: string[]): string[] {
	while (lines.length > 0 && lines[0]?.trim().length === 0) {
		lines.shift();
	}
	return lines;
}
