export interface PersonIdentity {
	displayName: string;
	fileName: string;
	wikiLink: string;
}

const WINDOWS_RESERVED_NAME =
	/^(?:CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\..*)?$/i;

export function createPersonIdentity(input: string): PersonIdentity {
	const displayName = input.replace(/\s*\r?\n\s*/g, " ").trim();
	if (displayName.length === 0) {
		throw new Error("Person name cannot be empty.");
	}

	let fileName = displayName
		.replace(/[\\/:*?"<>|#\[\]\^]/g, "-")
		.replace(/-+/g, "-")
		.replace(/^[.\s]+|[.\s]+$/g, "");
	fileName = Array.from(fileName).slice(0, 120).join("").replace(/[.\s]+$/g, "");

	if (WINDOWS_RESERVED_NAME.test(fileName)) {
		fileName = `_${fileName}`;
	}
	if (fileName.length === 0) {
		throw new Error("Person name does not contain a usable filename.");
	}

	const alias = displayName
		.replace(/\[/g, "［")
		.replace(/\]/g, "］")
		.replace(/\|/g, "¦");
	const wikiLink =
		fileName === displayName
			? `[[${fileName}]]`
			: `[[${fileName}|${alias}]]`;

	return { displayName, fileName, wikiLink };
}

export function formatTags(input: string): string {
	const tags = input
		.split(/[,，\n]+/)
		.map((tag) =>
			tag
				.trim()
				.replace(/^#+/, "")
				.replace(/\s+/g, "-")
				.replace(/[^\p{L}\p{N}_/-]+/gu, "-")
				.replace(/^[-/]+|[-/]+$/g, "")
		)
		.filter((tag) => tag.length > 0);

	return Array.from(new Set(tags), (tag) => `#${tag}`).join(" ");
}

export function createDailyNoteLink(path: string, isoDate: string): string {
	const target = path.replace(/\.md$/i, "");
	const basename = target.split("/").at(-1) ?? target;
	return basename === isoDate
		? `[[${isoDate}]]`
		: `[[${target}|${isoDate}]]`;
}
