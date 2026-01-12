import React from "react"
import type { GlobalSettings } from "@roo-code/types"

import { useAppTranslation } from "@/i18n/TranslationContext"
import { cn } from "@/lib/utils"
import { StandardTooltip } from "@/components/ui"

type AutoApproveToggles = Pick<
	GlobalSettings,
	| "alwaysAllowReadOnly"
	| "alwaysAllowWrite"
	| "alwaysAllowBrowser"
	| "alwaysApproveResubmit"
	| "alwaysAllowMcp"
	| "alwaysAllowModeSwitch"
	| "alwaysAllowSubtasks"
	| "alwaysAllowExecute"
	| "alwaysAllowFollowupQuestions"
	| "alwaysAllowUpdateTodoList"
>

export type AutoApproveSetting = keyof AutoApproveToggles

type AutoApproveConfig = {
	key: AutoApproveSetting
	labelKey: string
	descriptionKey: string
	icon: string
	testId: string
}

export const autoApproveSettingsConfig: Record<AutoApproveSetting, AutoApproveConfig> = {
	alwaysAllowReadOnly: {
		key: "alwaysAllowReadOnly",
		labelKey: "settings:autoApprove.readOnly.label",
		descriptionKey: "settings:autoApprove.readOnly.description",
		icon: "eye",
		testId: "always-allow-readonly-toggle",
	},
	alwaysAllowWrite: {
		key: "alwaysAllowWrite",
		labelKey: "settings:autoApprove.write.label",
		descriptionKey: "settings:autoApprove.write.description",
		icon: "edit",
		testId: "always-allow-write-toggle",
	},
	alwaysAllowBrowser: {
		key: "alwaysAllowBrowser",
		labelKey: "settings:autoApprove.browser.label",
		descriptionKey: "settings:autoApprove.browser.description",
		icon: "globe",
		testId: "always-allow-browser-toggle",
	},
	alwaysApproveResubmit: {
		key: "alwaysApproveResubmit",
		labelKey: "settings:autoApprove.retry.label",
		descriptionKey: "settings:autoApprove.retry.description",
		icon: "refresh",
		testId: "always-approve-resubmit-toggle",
	},
	alwaysAllowMcp: {
		key: "alwaysAllowMcp",
		labelKey: "settings:autoApprove.mcp.label",
		descriptionKey: "settings:autoApprove.mcp.description",
		icon: "plug",
		testId: "always-allow-mcp-toggle",
	},
	alwaysAllowModeSwitch: {
		key: "alwaysAllowModeSwitch",
		labelKey: "settings:autoApprove.modeSwitch.label",
		descriptionKey: "settings:autoApprove.modeSwitch.description",
		icon: "sync",
		testId: "always-allow-mode-switch-toggle",
	},
	alwaysAllowSubtasks: {
		key: "alwaysAllowSubtasks",
		labelKey: "settings:autoApprove.subtasks.label",
		descriptionKey: "settings:autoApprove.subtasks.description",
		icon: "list-tree",
		testId: "always-allow-subtasks-toggle",
	},
	alwaysAllowExecute: {
		key: "alwaysAllowExecute",
		labelKey: "settings:autoApprove.execute.label",
		descriptionKey: "settings:autoApprove.execute.description",
		icon: "terminal",
		testId: "always-allow-execute-toggle",
	},
	alwaysAllowFollowupQuestions: {
		key: "alwaysAllowFollowupQuestions",
		labelKey: "settings:autoApprove.followupQuestions.label",
		descriptionKey: "settings:autoApprove.followupQuestions.description",
		icon: "question",
		testId: "always-allow-followup-questions-toggle",
	},
	alwaysAllowUpdateTodoList: {
		key: "alwaysAllowUpdateTodoList",
		labelKey: "settings:autoApprove.updateTodoList.label",
		descriptionKey: "settings:autoApprove.updateTodoList.description",
		icon: "checklist",
		testId: "always-allow-update-todo-list-toggle",
	},
}

type AutoApproveToggleProps = AutoApproveToggles & {
	onToggle: (key: AutoApproveSetting, value: boolean) => void
}

export const AutoApproveToggle = ({ onToggle, ...props }: AutoApproveToggleProps) => {
	const { t } = useAppTranslation()
	const [open, setOpen] = React.useState(false)
	const panelRef = React.useRef<HTMLDivElement>(null)
	const triggerRef = React.useRef<HTMLButtonElement>(null)

	// Handle click outside to close panel
	React.useEffect(() => {
		if (!open) return

		const handleClickOutside = (event: MouseEvent) => {
			const target = event.target as Node
			if (
				(panelRef.current && panelRef.current.contains(target)) ||
				(triggerRef.current && triggerRef.current.contains(target))
			) {
				return
			}
			setOpen(false)
		}

		document.addEventListener("mousedown", handleClickOutside)
		return () => {
			document.removeEventListener("mousedown", handleClickOutside)
		}
	}, [open])

	// Get enabled settings count for display
	const enabledCount = Object.values(autoApproveSettingsConfig).filter(({ key }) => props[key]).length
	const totalCount = Object.values(autoApproveSettingsConfig).length

	return (
		<div className="relative" data-testid="auto-approve-toggle-root">
			<StandardTooltip content="Click to configure auto-approve settings">
				<button
					ref={triggerRef}
					onClick={() => setOpen(!open)}
					data-testid="auto-approve-toggle-trigger"
					className={cn(
						"inline-flex items-center relative whitespace-nowrap px-1.5 py-1 text-xs",
						"bg-transparent border border-[rgba(255,255,255,0.08)] rounded-md text-vscode-foreground",
						"transition-all duration-150 focus:outline-none focus-visible:ring-1 focus-visible:ring-vscode-focusBorder focus-visible:ring-inset",
						"opacity-90 hover:opacity-100 hover:bg-[rgba(255,255,255,0.03)] hover:border-[rgba(255,255,255,0.15)] cursor-pointer",
					)}>
					<span className="truncate">
						Auto Approve ({enabledCount}/{totalCount})
					</span>
				</button>
			</StandardTooltip>

			{/* Horizontal sliding panel */}
			<div
				ref={panelRef}
				className={cn(
					"absolute left-full top-0 z-50 bg-vscode-editor-background border border-vscode-dropdown-border shadow-md rounded-md",
					"flex flex-row items-center h-full transition-all duration-300 ease-in-out",
					"overflow-hidden whitespace-nowrap",
					// Mobile responsive: stack vertically on small screens
					"sm:flex-row flex-col sm:left-full sm:top-0 left-0 top-full sm:h-full h-auto",
					open
						? "opacity-100 translate-x-0 translate-y-0"
						: "opacity-0 sm:-translate-x-4 -translate-y-4 pointer-events-none",
				)}>
				{/* Settings List */}
				<div className="flex sm:flex-row flex-col items-center sm:h-full h-auto">
					{Object.values(autoApproveSettingsConfig).map(
						({ key, descriptionKey, labelKey, icon, testId }, index) => {
							const isEnabled = props[key]
							return (
								<StandardTooltip key={key} content={t(descriptionKey || "")}>
									<div
										onClick={() => onToggle(key, !props[key])}
										className={cn(
											"px-1.5 py-1 text-xs cursor-pointer flex items-center sm:h-full h-8 whitespace-nowrap",
											"hover:bg-vscode-list-hoverBackground sm:border-r border-b border-vscode-dropdown-border",
											"transition-all duration-300 ease-in-out transform",
											open ? "translate-x-0 translate-y-0" : "sm:-translate-x-8 -translate-y-8",
											isEnabled
												? "bg-vscode-list-activeSelectionBackground text-vscode-list-activeSelectionForeground"
												: "opacity-50",
										)}
										style={{
											transitionDelay: `${index * 50}ms`,
										}}
										data-testid={testId}>
										<div className="flex items-center gap-1.5">
											<span className={`codicon codicon-${icon} text-sm`} />
											<span className="text-xs sm:inline hidden">{t(labelKey)}</span>
										</div>
									</div>
								</StandardTooltip>
							)
						},
					)}
				</div>
			</div>
		</div>
	)
}
