export interface TimelineBlockDescriptor {
	id: string;
	name: string;
	icon: string;
	sectionHeading: string;
}

export interface TimelineEntry {
	id: string;
	blockId: string;
	blockName: string;
	icon: string;
	time?: string;
	title: string;
	excerpt?: string;
}

const TIME_MARKER_PATTERN = /^<!-- dayweave:time=(\d{2}:\d{2}) -->$/;

export function createTimelineMarker(time: string): string {
	return `<!-- dayweave:time=${time} -->`;
}

export function parseTimelineEntries(
	content: string,
	descriptors: readonly TimelineBlockDescriptor[]
): TimelineEntry[] {
	const descriptorBySection = new Map(
		descriptors.map((descriptor) => [descriptor.sectionHeading, descriptor])
	);
	const lines = content.split(/\r?\n/);
	const entries: TimelineEntry[] = [];
	let currentDescriptor: TimelineBlockDescriptor | undefined;

	for (let index = 0; index < lines.length; index += 1) {
		const line = lines[index]?.trim() ?? "";
		if (line.startsWith("## ")) {
			currentDescriptor = descriptorBySection.get(line);
			continue;
		}
		if (!currentDescriptor || !line.startsWith("### ")) {
			continue;
		}

		const title = cleanInlineMarkdown(line.slice(4)) || currentDescriptor.name;
		const time = readPrecedingTime(lines, index);
		const bodyLines: string[] = [];
		let bodyIndex = index + 1;
		for (; bodyIndex < lines.length; bodyIndex += 1) {
			const bodyLine = lines[bodyIndex] ?? "";
			if (/^##(?:#)?\s/.test(bodyLine.trim())) {
				break;
			}
			bodyLines.push(bodyLine);
		}

		entries.push({
			id: `${currentDescriptor.id}-${index}`,
			blockId: currentDescriptor.id,
			blockName: currentDescriptor.name,
			icon: currentDescriptor.icon,
			time,
			title,
			excerpt: findExcerpt(bodyLines)
		});
		index = bodyIndex - 1;
	}

	return entries
		.map((entry, index) => ({ entry, index }))
		.sort((left, right) => {
			if (left.entry.time && right.entry.time) {
				return left.entry.time.localeCompare(right.entry.time);
			}
			if (left.entry.time) {
				return -1;
			}
			if (right.entry.time) {
				return 1;
			}
			return left.index - right.index;
		})
		.map(({ entry }) => entry);
}

function readPrecedingTime(lines: readonly string[], headingIndex: number): string | undefined {
	for (let index = headingIndex - 1; index >= 0; index -= 1) {
		const line = lines[index]?.trim() ?? "";
		if (line.length === 0) {
			continue;
		}
		return TIME_MARKER_PATTERN.exec(line)?.[1];
	}
	return undefined;
}

function findExcerpt(lines: readonly string[]): string | undefined {
	const line = lines.find((candidate) => {
		const value = candidate.trim();
		return (
			value.length > 0 &&
			!value.startsWith("**") &&
			!value.startsWith("<!--")
		);
	});
	if (!line) {
		return undefined;
	}

	const value = cleanInlineMarkdown(line);
	const characters = Array.from(value);
	return characters.length > 110
		? `${characters.slice(0, 110).join("")}…`
		: value;
}

function cleanInlineMarkdown(value: string): string {
	return value
		.trim()
		.replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, "$2")
		.replace(/\[\[([^\]]+)\]\]/g, "$1")
		.replace(/[*_`]/g, "")
		.trim();
}
