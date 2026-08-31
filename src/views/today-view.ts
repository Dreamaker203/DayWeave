import { ItemView, Notice, WorkspaceLeaf, setIcon } from "obsidian";

import { VIEW_TYPE_DAYWEAVE_DASHBOARD } from "../constants";
import type { BlockRegistry } from "../core/block-registry";
import type { TimelineEntry } from "../core/timeline";

interface TimelineProvider {
	loadToday(): Promise<readonly TimelineEntry[]>;
}

interface CaptureOption {
	id: string;
	label: string;
	icon: string;
}

const PRIMARY_CAPTURE: CaptureOption = {
	id: "event",
	label: "留下一件值得记住的事",
	icon: "sparkles"
};

const SECONDARY_CAPTURES: readonly CaptureOption[] = [
	{ id: "people", label: "遇见一个人", icon: "user-round" },
	{ id: "insight", label: "想明白了一件事", icon: "brain" },
	{ id: "learning", label: "学会了什么", icon: "book-open" },
	{ id: "idea", label: "冒出了一个想法", icon: "lightbulb" },
	{ id: "decision", label: "做了一个决定", icon: "scale" }
];

export class DayWeaveTodayView extends ItemView {
	constructor(
		leaf: WorkspaceLeaf,
		private readonly registry: BlockRegistry,
		private readonly timelineProvider: TimelineProvider,
		private readonly onCapture: (blockId: string) => void
	) {
		super(leaf);
	}

	getViewType(): string {
		return VIEW_TYPE_DAYWEAVE_DASHBOARD;
	}

	getDisplayText(): string {
		return "Today · DayWeave";
	}

	getIcon(): string {
		return "calendar-heart";
	}

	async onOpen(): Promise<void> {
		await this.refresh();
	}

	async refresh(): Promise<void> {
		let entries: readonly TimelineEntry[] = [];
		try {
			entries = await this.timelineProvider.loadToday();
		} catch (error: unknown) {
			const message = error instanceof Error ? error.message : "Unknown error";
			new Notice(`DayWeave 无法读取今天的记录：${message}`);
		}
		this.renderToday(entries);
	}

	private renderToday(entries: readonly TimelineEntry[]): void {
		const { contentEl } = this;
		contentEl.empty();
		contentEl.addClass("dayweave-today");

		const shellEl = contentEl.createDiv("dayweave-today__shell");
		this.renderHero(shellEl, new Date());
		this.renderCapture(shellEl);
		this.renderTimeline(shellEl, entries);
	}

	private renderHero(containerEl: HTMLElement, date: Date): void {
		const heroEl = containerEl.createEl("header", {
			cls: "dayweave-today__hero"
		});
		const copyEl = heroEl.createDiv("dayweave-today__hero-copy");
		copyEl.createEl("p", {
			cls: "dayweave-today__date",
			text: formatEditorialDate(date)
		});
		copyEl.createEl("h1", {
			cls: "dayweave-today__title",
			text: "今天留下些什么？"
		});
		copyEl.createEl("p", {
			cls: "dayweave-today__subtitle",
			text: "有些日子过去了，有些日子留下了。"
		});

		const timeEl = heroEl.createDiv("dayweave-today__time-mark");
		timeEl.createSpan({
			cls: "dayweave-today__year",
			text: String(date.getFullYear())
		});
		timeEl.createSpan({
			cls: "dayweave-today__day-number",
			text: `Day ${getDayOfYear(date)}`
		});
	}

	private renderCapture(containerEl: HTMLElement): void {
		const sectionEl = containerEl.createEl("section", {
			cls: "dayweave-capture"
		});
		const sectionHeaderEl = sectionEl.createDiv("dayweave-section-heading");
		sectionHeaderEl.createSpan({ text: "CAPTURE" });
		const quickButton = sectionHeaderEl.createEl("button", {
			cls: "dayweave-quick-capture",
			text: "Quick capture"
		});
		const quickIconEl = quickButton.createSpan();
		setIcon(quickIconEl, "corner-down-left");
		quickButton.addEventListener("click", () => this.openCapture(PRIMARY_CAPTURE));

		const primaryButton = sectionEl.createEl("button", {
			cls: "dayweave-capture__primary",
			attr: { type: "button", "aria-label": PRIMARY_CAPTURE.label }
		});
		const primaryIconEl = primaryButton.createSpan(
			"dayweave-capture__primary-icon"
		);
		setIcon(primaryIconEl, PRIMARY_CAPTURE.icon);
		const primaryCopyEl = primaryButton.createDiv(
			"dayweave-capture__primary-copy"
		);
		primaryCopyEl.createSpan({
			cls: "dayweave-capture__primary-kicker",
			text: "此刻，有什么不想忘记？"
		});
		primaryCopyEl.createSpan({
			cls: "dayweave-capture__primary-label",
			text: PRIMARY_CAPTURE.label
		});
		const primaryArrowEl = primaryButton.createSpan(
			"dayweave-capture__primary-arrow"
		);
		setIcon(primaryArrowEl, "arrow-up-right");
		primaryButton.addEventListener("click", () =>
			this.openCapture(PRIMARY_CAPTURE)
		);

		const secondaryEl = sectionEl.createDiv("dayweave-capture__secondary");
		for (const option of SECONDARY_CAPTURES) {
			this.renderSecondaryCapture(secondaryEl, option);
		}
	}

	private renderSecondaryCapture(
		containerEl: HTMLElement,
		option: CaptureOption
	): void {
		const isAvailable = this.registry.get(option.id) !== undefined;
		const buttonEl = containerEl.createEl("button", {
			cls: `dayweave-capture__secondary-item${
				isAvailable ? "" : " is-unavailable"
			}`,
			attr: {
				type: "button",
				"aria-label": option.label,
				"aria-disabled": String(!isAvailable)
			}
		});
		buttonEl.disabled = !isAvailable;
		const iconEl = buttonEl.createSpan("dayweave-capture__secondary-icon");
		setIcon(iconEl, option.icon);
		buttonEl.createSpan({
			cls: "dayweave-capture__secondary-label",
			text: option.label
		});
		if (!isAvailable) {
			buttonEl.createSpan({
				cls: "dayweave-capture__secondary-status",
				text: "稍后"
			});
		} else {
			const arrowEl = buttonEl.createSpan(
				"dayweave-capture__secondary-arrow"
			);
			setIcon(arrowEl, "arrow-right");
		}
		if (isAvailable) {
			buttonEl.addEventListener("click", () => this.openCapture(option));
		}
	}

	private renderTimeline(
		containerEl: HTMLElement,
		entries: readonly TimelineEntry[]
	): void {
		const sectionEl = containerEl.createEl("section", {
			cls: "dayweave-timeline"
		});
		const sectionHeaderEl = sectionEl.createDiv("dayweave-section-heading");
		sectionHeaderEl.createSpan({ text: "TODAY'S THREAD" });
		sectionHeaderEl.createSpan({
			cls: "dayweave-timeline__count",
			text: entries.length === 0 ? "尚未落笔" : `${entries.length} 个片段`
		});

		if (entries.length === 0) {
			const emptyEl = sectionEl.createDiv("dayweave-timeline__empty");
			emptyEl.createSpan("dayweave-timeline__empty-node");
			emptyEl.createEl("p", {
				text: "今天还很安静。第一条记录，会从这里开始。"
			});
			return;
		}

		const listEl = sectionEl.createDiv("dayweave-timeline__list");
		for (const entry of entries) {
			const itemEl = listEl.createEl("article", {
				cls: "dayweave-timeline__item"
			});
			const railEl = itemEl.createDiv("dayweave-timeline__rail");
			railEl.createSpan("dayweave-timeline__node");

			itemEl.createEl("time", {
				cls: "dayweave-timeline__time",
				text: entry.time ?? "TODAY"
			});
			const bodyEl = itemEl.createDiv("dayweave-timeline__body");
			const metaEl = bodyEl.createDiv("dayweave-timeline__meta");
			const iconEl = metaEl.createSpan("dayweave-timeline__icon");
			setIcon(iconEl, entry.icon);
			metaEl.createSpan({ text: entry.blockName });
			bodyEl.createEl("h3", {
				cls: "dayweave-timeline__entry-title",
				text: entry.title
			});
			if (entry.excerpt && entry.excerpt !== entry.title) {
				bodyEl.createEl("p", {
					cls: "dayweave-timeline__excerpt",
					text: entry.excerpt
				});
			}
		}
	}

	private openCapture(option: CaptureOption): void {
		if (!this.registry.get(option.id)) {
			new Notice(`${option.label}将在后续阶段开放。`);
			return;
		}
		this.onCapture(option.id);
	}
}

function formatEditorialDate(date: Date): string {
	const weekday = new Intl.DateTimeFormat("en-US", {
		weekday: "long"
	}).format(date);
	const month = new Intl.DateTimeFormat("en-US", {
		month: "long"
	}).format(date);
	const day = String(date.getDate()).padStart(2, "0");
	return `${weekday} · ${day} ${month}`.toUpperCase();
}

function getDayOfYear(date: Date): number {
	const current = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
	const start = Date.UTC(date.getFullYear(), 0, 0);
	const difference = current - start;
	return Math.floor(difference / 86_400_000);
}
