import { Plugin } from "obsidian";

import { VIEW_TYPE_DAYWEAVE_DASHBOARD } from "./constants";
import { DayWeaveSettingTab } from "./settings/settings-tab";
import { parseSettings } from "./settings/settings";
import type { DayWeaveSettings } from "./settings/settings";
import { DayWeaveDashboardView } from "./views/dashboard-view";

export default class DayWeavePlugin extends Plugin {
	settings!: DayWeaveSettings;

	async onload(): Promise<void> {
		await this.loadSettings();

		this.registerView(
			VIEW_TYPE_DAYWEAVE_DASHBOARD,
			(leaf) => new DayWeaveDashboardView(leaf)
		);

		this.addRibbonIcon("calendar-heart", "Open DayWeave", () => {
			void this.openDashboard();
		});

		this.addCommand({
			id: "open-today",
			name: "Open Today",
			callback: () => {
				void this.openDashboard();
			}
		});

		this.addSettingTab(new DayWeaveSettingTab(this.app, this));

		this.app.workspace.onLayoutReady(() => {
			if (this.settings.openDashboardOnStartup) {
				void this.openDashboard();
			}
		});
	}

	onunload(): void {
		this.app.workspace.detachLeavesOfType(VIEW_TYPE_DAYWEAVE_DASHBOARD);
	}

	async saveSettings(): Promise<void> {
		await this.saveData(this.settings);
	}

	private async loadSettings(): Promise<void> {
		const savedSettings: unknown = await this.loadData();
		this.settings = parseSettings(savedSettings);
	}

	private async openDashboard(): Promise<void> {
		const existingLeaf = this.app.workspace.getLeavesOfType(
			VIEW_TYPE_DAYWEAVE_DASHBOARD
		)[0];

		if (existingLeaf) {
			await this.app.workspace.revealLeaf(existingLeaf);
			return;
		}

		const leaf = this.app.workspace.getLeaf("tab");
		await leaf.setViewState({
			type: VIEW_TYPE_DAYWEAVE_DASHBOARD,
			active: true
		});
		await this.app.workspace.revealLeaf(leaf);
	}
}
