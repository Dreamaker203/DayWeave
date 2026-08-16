export interface DayWeaveSettings {
	dailyNotesFolder: string;
	dateFormat: string;
	peopleFolder: string;
	autoCreatePeopleNotes: boolean;
	openDashboardOnStartup: boolean;
}

export const DEFAULT_SETTINGS: Readonly<DayWeaveSettings> = {
	dailyNotesFolder: "Daily",
	dateFormat: "YYYY-MM-DD",
	peopleFolder: "People",
	autoCreatePeopleNotes: true,
	openDashboardOnStartup: true
};

export function parseSettings(value: unknown): DayWeaveSettings {
	const settings = isRecord(value) ? value : {};

	return {
		dailyNotesFolder: readString(
			settings.dailyNotesFolder,
			DEFAULT_SETTINGS.dailyNotesFolder
		),
		dateFormat: readString(settings.dateFormat, DEFAULT_SETTINGS.dateFormat),
		peopleFolder: readString(settings.peopleFolder, DEFAULT_SETTINGS.peopleFolder),
		autoCreatePeopleNotes: readBoolean(
			settings.autoCreatePeopleNotes,
			DEFAULT_SETTINGS.autoCreatePeopleNotes
		),
		openDashboardOnStartup: readBoolean(
			settings.openDashboardOnStartup,
			DEFAULT_SETTINGS.openDashboardOnStartup
		)
	};
}

export function normalizeFolderPath(value: string, fallback: string): string {
	const normalized = value.trim().replace(/^\/+|\/+$/g, "");
	return normalized.length > 0 ? normalized : fallback;
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readString(value: unknown, fallback: string): string {
	return typeof value === "string" && value.trim().length > 0 ? value : fallback;
}

function readBoolean(value: unknown, fallback: boolean): boolean {
	return typeof value === "boolean" ? value : fallback;
}
