import { ItemView, Notice, WorkspaceLeaf, setIcon } from "obsidian";

import { DAYWEAVE_TAGLINE, VIEW_TYPE_DAYWEAVE_DASHBOARD } from "../constants";
import type { BlockRegistry } from "../core/block-registry";

interface DashboardCard {
	id: string;
	name: string;
	icon: string;
	description: string;
}

const DASHBOARD_CARDS: readonly DashboardCard[] = [
	{
		id: "event",
		name: "Event",
		icon: "sparkles",
		description: "An important moment worth remembering."
	},
	{
		id: "people",
		name: "People",
		icon: "users",
		description: "A person or conversation that mattered."
	},
	{
		id: "learning",
		name: "Learning",
		icon: "book-open",
		description: "Something you truly understood today."
	},
	{
		id: "insight",
		name: "Insight",
		icon: "brain",
		description: "A meaningful shift in how you see things."
	},
	{
		id: "idea",
		name: "Idea",
		icon: "lightbulb",
		description: "A possibility you want to revisit."
	},
	{
		id: "decision",
		name: "Decision",
		icon: "scale",
		description: "A choice your future self should understand."
	}
];

export class DayWeaveDashboardView extends ItemView {
	constructor(
		leaf: WorkspaceLeaf,
		private readonly registry: BlockRegistry,
		private readonly onCapture: (blockId: string) => void
	) {
		super(leaf);
	}

	getViewType(): string {
		return VIEW_TYPE_DAYWEAVE_DASHBOARD;
	}

	getDisplayText(): string {
		return "DayWeave";
	}

	getIcon(): string {
		return "calendar-heart";
	}

	async onOpen(): Promise<void> {
		this.renderDashboard();
	}

	private renderDashboard(): void {
		const { contentEl } = this;
		contentEl.empty();
		contentEl.addClass("dayweave-dashboard");

		const shellEl = contentEl.createDiv("dayweave-dashboard__shell");
		const headerEl = shellEl.createEl("header", {
			cls: "dayweave-dashboard__header"
		});

		headerEl.createEl("p", {
			cls: "dayweave-dashboard__date",
			text: formatDashboardDate(new Date())
		});
		headerEl.createEl("h1", {
			cls: "dayweave-dashboard__title",
			text: "今天，什么值得留下？"
		});
		headerEl.createEl("p", {
			cls: "dayweave-dashboard__tagline",
			text: DAYWEAVE_TAGLINE
		});

		const gridEl = shellEl.createDiv("dayweave-dashboard__grid");
		for (const card of DASHBOARD_CARDS) {
			this.renderCard(gridEl, card);
		}
	}

	private renderCard(containerEl: HTMLElement, card: DashboardCard): void {
		const definition = this.registry.get(card.id);
		const name = definition?.name ?? card.name;
		const icon = definition?.icon ?? card.icon;
		const description = definition?.description ?? card.description;
		const cardEl = containerEl.createEl("button", {
			cls: "dayweave-dashboard__card",
			attr: {
				type: "button",
				"aria-label": `Add ${name}`,
				"data-dayweave-block": card.id
			}
		});
		const iconEl = cardEl.createSpan("dayweave-dashboard__card-icon");
		setIcon(iconEl, icon);

		const copyEl = cardEl.createDiv("dayweave-dashboard__card-copy");
		copyEl.createEl("strong", {
			cls: "dayweave-dashboard__card-name",
			text: name
		});
		copyEl.createEl("span", {
			cls: "dayweave-dashboard__card-description",
			text: description
		});

		cardEl.addEventListener("click", () => {
			if (!definition) {
				new Notice(`${name} capture is planned for a later phase.`);
				return;
			}
			this.onCapture(definition.id);
		});
	}
}

function formatDashboardDate(date: Date): string {
	const weekday = new Intl.DateTimeFormat("en-US", {
		weekday: "long"
	}).format(date);
	const year = date.getFullYear();
	const month = String(date.getMonth() + 1).padStart(2, "0");
	const day = String(date.getDate()).padStart(2, "0");

	return `${weekday} · ${year}.${month}.${day}`;
}
