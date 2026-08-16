import { App, PluginSettingTab, Setting } from "obsidian";

import type DayWeavePlugin from "../main";
import { DEFAULT_SETTINGS, normalizeFolderPath } from "./settings";

export class DayWeaveSettingTab extends PluginSettingTab {
	constructor(app: App, private readonly plugin: DayWeavePlugin) {
		super(app, plugin);
	}

	display(): void {
		const { containerEl } = this;
		containerEl.empty();

		containerEl.createEl("h2", { text: "DayWeave" });
		containerEl.createEl("p", {
			cls: "setting-item-description",
			text: "Configure where DayWeave will store your local Markdown notes."
		});

		this.renderDailyNotesSettings(containerEl);
		this.renderPeopleSettings(containerEl);
		this.renderInterfaceSettings(containerEl);
	}

	private renderDailyNotesSettings(containerEl: HTMLElement): void {
		containerEl.createEl("h3", { text: "Daily Notes" });

		new Setting(containerEl)
			.setName("Daily Notes folder")
			.setDesc("Folder used for DayWeave daily notes.")
			.addText((text) =>
				text
					.setPlaceholder(DEFAULT_SETTINGS.dailyNotesFolder)
					.setValue(this.plugin.settings.dailyNotesFolder)
					.onChange(async (value) => {
						this.plugin.settings.dailyNotesFolder = normalizeFolderPath(
							value,
							DEFAULT_SETTINGS.dailyNotesFolder
						);
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName("Date format")
			.setDesc("Moment-style format used for daily note filenames.")
			.addText((text) =>
				text
					.setPlaceholder(DEFAULT_SETTINGS.dateFormat)
					.setValue(this.plugin.settings.dateFormat)
					.onChange(async (value) => {
						this.plugin.settings.dateFormat =
							value.trim() || DEFAULT_SETTINGS.dateFormat;
						await this.plugin.saveSettings();
					})
			);
	}

	private renderPeopleSettings(containerEl: HTMLElement): void {
		containerEl.createEl("h3", { text: "People" });

		new Setting(containerEl)
			.setName("People folder")
			.setDesc("Folder used for person notes created by DayWeave.")
			.addText((text) =>
				text
					.setPlaceholder(DEFAULT_SETTINGS.peopleFolder)
					.setValue(this.plugin.settings.peopleFolder)
					.onChange(async (value) => {
						this.plugin.settings.peopleFolder = normalizeFolderPath(
							value,
							DEFAULT_SETTINGS.peopleFolder
						);
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName("Create person notes automatically")
			.setDesc("Create a local note the first time a person is captured.")
			.addToggle((toggle) =>
				toggle
					.setValue(this.plugin.settings.autoCreatePeopleNotes)
					.onChange(async (value) => {
						this.plugin.settings.autoCreatePeopleNotes = value;
						await this.plugin.saveSettings();
					})
			);
	}

	private renderInterfaceSettings(containerEl: HTMLElement): void {
		containerEl.createEl("h3", { text: "Interface" });

		new Setting(containerEl)
			.setName("Open Dashboard on startup")
			.setDesc("Open DayWeave after the Obsidian workspace is ready.")
			.addToggle((toggle) =>
				toggle
					.setValue(this.plugin.settings.openDashboardOnStartup)
					.onChange(async (value) => {
						this.plugin.settings.openDashboardOnStartup = value;
						await this.plugin.saveSettings();
					})
			);
	}
}
