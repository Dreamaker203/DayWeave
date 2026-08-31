export function createWikiLink(input: string): string {
	const value = input.replace(/\s*\r?\n\s*/g, " ").trim();
	if (value.length === 0) {
		throw new Error("Wiki link target cannot be empty.");
	}
	if (value.startsWith("[[") && value.endsWith("]]")) {
		return value;
	}

	return `[[${value.replace(/\]\]/g, "］］")}]]`;
}
