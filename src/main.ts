import { Notice, Plugin } from "obsidian";

import { EVENT_BLOCK } from "./blocks/event";
import { INSIGHT_BLOCK } from "./blocks/insight";
import { LEARNING_BLOCK } from "./blocks/learning";
import { PEOPLE_BLOCK } from "./blocks/people";
import { VIEW_TYPE_DAYWEAVE_DASHBOARD } from "./constants";
import { BlockRegistry } from "./core/block-registry";
import { JournalService } from "./core/journal-service";
import { MarkdownService } from "./core/markdown-service";
import { BlockModal } from "./modals/block-modal";
import { DailyNoteService } from "./services/daily-note-service";
import { FileService } from "./services/file-service";
import { PeopleService } from "./services/people-service";
import { TimelineService } from "./services/timeline-service";
import { DayWeaveSettingTab } from "./settings/settings-tab";
import { parseSettings } from "./settings/settings";
import type { DayWeaveSettings } from "./settings/settings";
import { DayWeaveTodayView } from "./views/today-view";

export default class DayWeavePlugin extends Plugin {
	settings!: DayWeaveSettings;
	private readonly blockRegistry = new BlockRegistry();
	private journalService!: JournalService;
	private timelineService!: TimelineService;

	async onload(): Promise<void> {
		await this.loadSettings();
		this.registerBlocks();
		this.initializeServices();

		this.registerView(
			VIEW_TYPE_DAYWEAVE_DASHBOARD,
			(leaf) =>
				new DayWeaveTodayView(
					leaf,
					this.blockRegistry,
					{ loadToday: () => this.timelineService.loadToday(this.settings) },
					(blockId) => this.openBlockModal(blockId)
				)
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

		this.addCommand({
			id: "add-event",
			name: "Add Event",
			callback: () => this.openBlockModal(EVENT_BLOCK.id)
		});

		this.addCommand({
			id: "add-person",
			name: "Add Person",
			callback: () => this.openBlockModal(PEOPLE_BLOCK.id)
		});

		this.addCommand({
			id: "add-learning",
			name: "Add Learning",
			callback: () => this.openBlockModal(LEARNING_BLOCK.id)
		});

		this.addCommand({
			id: "add-insight",
			name: "Add Insight",
			callback: () => this.openBlockModal(INSIGHT_BLOCK.id)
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

	private registerBlocks(): void {
		this.blockRegistry.register(EVENT_BLOCK);
		this.blockRegistry.register(PEOPLE_BLOCK);
		this.blockRegistry.register(LEARNING_BLOCK);
		this.blockRegistry.register(INSIGHT_BLOCK);
	}

	private initializeServices(): void {
		const fileService = new FileService(this.app.vault);
		const markdownService = new MarkdownService();
		const dailyNoteService = new DailyNoteService(fileService, markdownService);
		this.timelineService = new TimelineService(fileService, this.blockRegistry);
		this.journalService = new JournalService(
			this.blockRegistry,
			dailyNoteService
		);
		const peopleService = new PeopleService(fileService, markdownService);
		this.journalService.registerPostProcessor(
			PEOPLE_BLOCK.id,
			(context) => peopleService.recordInteraction(context)
		);
	}

	private openBlockModal(blockId: string): void {
		const definition = this.blockRegistry.get(blockId);
		if (!definition) {
			new Notice(`DayWeave block is not available: ${blockId}`);
			return;
		}

		new BlockModal(this.app, definition, async (data) => {
			const result = await this.journalService.capture(
				definition.id,
				data,
				this.settings
			);
			const savedMessage = `${definition.name} saved to ${result.dailyNotePath}`;
			if (result.warnings.length > 0) {
				new Notice(`${savedMessage}\n${result.warnings.join("\n")}`, 8000);
			}
			try {
				await this.refreshTodayViews();
				await this.openDashboard();
			} catch (error: unknown) {
				const message = error instanceof Error ? error.message : "Unknown error";
				new Notice(`记录已保存，但 Today 页面刷新失败：${message}`, 8000);
			}
		}).open();
	}

	private async refreshTodayViews(): Promise<void> {
		const leaves = this.app.workspace.getLeavesOfType(
			VIEW_TYPE_DAYWEAVE_DASHBOARD
		);
		await Promise.all(
			leaves.map(async (leaf) => {
				if (leaf.view instanceof DayWeaveTodayView) {
					await leaf.view.refresh();
				}
			})
		);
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
