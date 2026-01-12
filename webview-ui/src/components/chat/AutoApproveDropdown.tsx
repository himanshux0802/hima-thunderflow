import React from "react"
import { Settings, CheckCheck, X } from "lucide-react"

import { vscode } from "@/utils/vscode"
import { cn } from "@/lib/utils"
import { useExtensionState } from "@/context/ExtensionStateContext"
import { useAppTranslation } from "@/i18n/TranslationContext"
import { StandardTooltip } from "@/components/ui"
import { AutoApproveSetting, autoApproveSettingsConfig } from "../settings/AutoApproveToggle"
import { useAutoApprovalToggles } from "@/hooks/useAutoApprovalToggles"
import { useAutoApprovalState } from "@/hooks/useAutoApprovalState"

interface AutoApproveDropdownProps {
	disabled?: boolean
	triggerClassName?: string
}

export const AutoApproveDropdown = ({ disabled = false, triggerClassName = "" }: AutoApproveDropdownProps) => {
	const [open, setOpen] = React.useState(false)
	const { t } = useAppTranslation()
	const panelRef = React.useRef<HTMLDivElement>(null)
	const triggerRef = React.useRef<HTMLButtonElement>(null)

	const {
		autoApprovalEnabled,
		setAutoApprovalEnabled,
		alwaysApproveResubmit,
		setAlwaysAllowReadOnly,
		setAlwaysAllowWrite,
		setAlwaysAllowExecute,
		setAlwaysAllowBrowser,
		setAlwaysAllowMcp,
		setAlwaysAllowModeSwitch,
		setAlwaysAllowSubtasks,
		setAlwaysApproveResubmit,
		setAlwaysAllowFollowupQuestions,
		setAlwaysAllowUpdateTodoList,
	} = useExtensionState()

	const baseToggles = useAutoApprovalToggles()

	const toggles = React.useMemo(
		() => ({
			...baseToggles,
			alwaysApproveResubmit: alwaysApproveResubmit,
		}),
		[baseToggles, alwaysApproveResubmit],
	)

	const onAutoApproveToggle = React.useCallback(
		(key: AutoApproveSetting, value: boolean) => {
			vscode.postMessage({ type: key, bool: value })

			switch (key) {
				case "alwaysAllowReadOnly":
					setAlwaysAllowReadOnly(value)
					break
				case "alwaysAllowWrite":
					setAlwaysAllowWrite(value)
					break
				case "alwaysAllowExecute":
					setAlwaysAllowExecute(value)
					break
				case "alwaysAllowBrowser":
					setAlwaysAllowBrowser(value)
					break
				case "alwaysAllowMcp":
					setAlwaysAllowMcp(value)
					break
				case "alwaysAllowModeSwitch":
					setAlwaysAllowModeSwitch(value)
					break
				case "alwaysAllowSubtasks":
					setAlwaysAllowSubtasks(value)
					break
				case "alwaysApproveResubmit":
					setAlwaysApproveResubmit(value)
					break
				case "alwaysAllowFollowupQuestions":
					setAlwaysAllowFollowupQuestions(value)
					break
				case "alwaysAllowUpdateTodoList":
					setAlwaysAllowUpdateTodoList(value)
					break
			}

			if (value && !autoApprovalEnabled) {
				setAutoApprovalEnabled(true)
				vscode.postMessage({ type: "autoApprovalEnabled", bool: true })
			}
		},
		[
			autoApprovalEnabled,
			setAlwaysAllowReadOnly,
			setAlwaysAllowWrite,
			setAlwaysAllowExecute,
			setAlwaysAllowBrowser,
			setAlwaysAllowMcp,
			setAlwaysAllowModeSwitch,
			setAlwaysAllowSubtasks,
			setAlwaysApproveResubmit,
			setAlwaysAllowFollowupQuestions,
			setAlwaysAllowUpdateTodoList,
			setAutoApprovalEnabled,
		],
	)

	const handleOpenSettings = React.useCallback(
		() =>
			window.postMessage({ type: "action", action: "settingsButtonClicked", values: { section: "autoApprove" } }),
		[],
	)

	const positionDropdown = React.useCallback(() => {
		if (triggerRef.current && panelRef.current) {
			const triggerRect = triggerRef.current.getBoundingClientRect()
			const viewportWidth = window.innerWidth
			const margin = 10

			let panelWidth = viewportWidth < 500 ? viewportWidth - margin * 2 : 320
			let left = viewportWidth < 500 ? margin : triggerRect.left

			if (viewportWidth >= 500) {
				if (left + panelWidth > viewportWidth) {
					left = viewportWidth - panelWidth - margin
				}
				if (left < margin) left = margin
			}

			const bottom = window.innerHeight - triggerRect.top + 5

			panelRef.current.style.position = "fixed"
			panelRef.current.style.left = `${left}px`
			panelRef.current.style.bottom = `${bottom}px`
			panelRef.current.style.width = `${panelWidth}px`
		}
	}, [])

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

		const handleResize = () => {
			positionDropdown()
		}

		positionDropdown()

		document.addEventListener("mousedown", handleClickOutside)
		window.addEventListener("resize", handleResize)
		return () => {
			document.removeEventListener("mousedown", handleClickOutside)
			window.removeEventListener("resize", handleResize)
		}
	}, [open, positionDropdown])

	const settingsArray = Object.values(autoApproveSettingsConfig)
	const enabledCount = React.useMemo(() => {
		return Object.values(toggles).filter((value) => !!value).length
	}, [toggles])

	const totalCount = React.useMemo(() => {
		return Object.keys(toggles).length
	}, [toggles])

	const { effectiveAutoApprovalEnabled } = useAutoApprovalState(toggles, autoApprovalEnabled)

	const tooltipText =
		!effectiveAutoApprovalEnabled || enabledCount === 0
			? t("chat:autoApprove.tooltipManage")
			: t("chat:autoApprove.tooltipStatus", {
					toggles: settingsArray
						.filter((setting) => toggles[setting.key])
						.map((setting) => t(setting.labelKey))
						.join(", "),
				})

	return (
		<div className="relative overflow-visible z-[999999]" data-testid="auto-approve-dropdown-root">
			<StandardTooltip content={tooltipText}>
				<button
					ref={triggerRef}
					disabled={disabled}
					onClick={() => setOpen(!open)}
					data-testid="auto-approve-dropdown-trigger"
					style={{
						padding: "4px 8px",
						borderRadius: "12px",
						background: "linear-gradient(135deg, rgb(30, 30, 30) 0%, rgb(40, 40, 40) 100%)",
						border: "1px solid rgba(255, 255, 255, 0.1)",
						boxShadow: "0 4px 12px rgba(0, 0, 0, 0.2)",
						color: "#f3f4f6",
						transition: "all 0.2s ease",
					}}
					onMouseEnter={(e) => {
						if (!disabled) {
							e.currentTarget.style.borderColor = "rgba(0, 122, 204, 0.3)"
							e.currentTarget.style.boxShadow = "0 6px 16px rgba(0, 0, 0, 0.3)"
						}
					}}
					onMouseLeave={(e) => {
						if (!disabled) {
							e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.1)"
							e.currentTarget.style.boxShadow = "0 4px 12px rgba(0, 0, 0, 0.2)"
						}
					}}
					className={cn(
						"inline-flex items-center gap-1 relative whitespace-nowrap text-xs",
						"focus:outline-none focus-visible:ring-1 focus-visible:ring-vscode-focusBorder focus-visible:ring-inset",
						disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer",
						triggerClassName,
					)}>
					{!effectiveAutoApprovalEnabled ? (
						<X className="size-2 flex-shrink-0" />
					) : (
						<CheckCheck className="size-2 flex-shrink-0" />
					)}

					<span className="truncate min-w-0">
						{!effectiveAutoApprovalEnabled
							? t("chat:autoApprove.triggerLabelOff")
							: enabledCount === totalCount
								? t("chat:autoApprove.triggerLabelAll")
								: t("chat:autoApprove.triggerLabel", { count: enabledCount })}
					</span>
				</button>
			</StandardTooltip>

			<div
				ref={panelRef}
				style={{
					padding: "12px",
					background: "linear-gradient(135deg, rgb(30, 30, 30) 0%, rgb(40, 40, 40) 100%)",
					border: "1px solid rgba(255, 255, 255, 0.1)",
					boxShadow: "0 4px 12px rgba(0, 0, 0, 0.2)",
					borderRadius: "16px",
					color: "#f3f4f6",
				}}
				className={cn(
					"fixed z-[999999] transition-all duration-200",
					"left-0 bottom-full mb-2 overflow-hidden max-h-[70vh] overflow-y-auto scrollbar-hide",
					open
						? "opacity-100 translate-y-0 scale-100"
						: "opacity-0 translate-y-4 scale-90 pointer-events-none",
				)}
				onMouseEnter={(e) => {
					e.currentTarget.style.borderColor = "rgba(0, 122, 204, 0.3)"
					e.currentTarget.style.boxShadow = "0 6px 16px rgba(0, 0, 0, 0.3)"
				}}
				onMouseLeave={(e) => {
					e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.1)"
					e.currentTarget.style.boxShadow = "0 4px 12px rgba(0, 0, 0, 0.2)"
				}}>
				<div className="flex items-center gap-2 mb-3 pb-2 border-b border-vscode-dropdown-border/50">
					<div className="text-sm font-semibold text-vscode-foreground">Auto-approve Settings</div>
				</div>

				<div className="space-y-1.5">
					{settingsArray.map(({ key, labelKey, descriptionKey, icon }, index) => {
						const isEnabled = toggles[key]
						return (
							<div
								key={key}
								style={{
									padding: "10px",
									borderRadius: "12px",
									background: "linear-gradient(135deg, rgb(50, 50, 50) 0%, rgb(60, 60, 60) 100%)",
									border: "1px solid rgba(255, 255, 255, 0.1)",
									boxShadow: "0 2px 8px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.1)",
									transition: "all 0.2s ease",
								}}
								onMouseEnter={(e) => {
									e.currentTarget.style.borderColor = "rgba(0, 122, 204, 0.4)"
									e.currentTarget.style.boxShadow =
										"0 4px 12px rgba(0, 0, 0, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.15)"
								}}
								onMouseLeave={(e) => {
									e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.1)"
									e.currentTarget.style.boxShadow =
										"0 2px 8px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.1)"
								}}
								className="flex items-center justify-between">
								<div className="flex items-center gap-2.5 flex-1 min-w-0 pr-2">
									<div
										className={cn(
											"flex items-center justify-center w-6 h-6 rounded",
											isEnabled ? "text-green-400" : "text-vscode-descriptionForeground",
										)}>
										<span className={`codicon codicon-${icon} text-sm`} />
									</div>
									<div className="min-w-0 flex-1">
										<div className="text-sm font-medium truncate">{t(labelKey)}</div>
										<div className="text-xs text-vscode-descriptionForeground leading-tight line-clamp-2">
											{t(descriptionKey)}
										</div>
									</div>
								</div>

								<button
									onClick={() => onAutoApproveToggle(key, !isEnabled)}
									disabled={!effectiveAutoApprovalEnabled}
									className={cn(
										"relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none flex-shrink-0",
										!effectiveAutoApprovalEnabled && "opacity-50 cursor-not-allowed",
										isEnabled ? "bg-green-500" : "bg-gray-600",
									)}
									data-testid={`auto-approve-toggle-${key}`}>
									<span
										className={cn(
											"inline-block h-3.5 w-3.5 transform rounded-full transition-transform bg-white",
											isEnabled ? "translate-x-4" : "translate-x-0.5",
										)}
									/>
								</button>
							</div>
						)
					})}
				</div>

				<div className="border-t border-vscode-dropdown-border/50 pt-3 mt-3">
					<button
						onClick={handleOpenSettings}
						style={{
							padding: "10px 12px",
							borderRadius: "12px",
							background: "linear-gradient(135deg, rgb(50, 50, 50) 0%, rgb(60, 60, 60) 100%)",
							border: "1px solid rgba(255, 255, 255, 0.1)",
							boxShadow: "0 2px 8px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.1)",
							transition: "all 0.2s ease",
						}}
						onMouseEnter={(e) => {
							e.currentTarget.style.borderColor = "rgba(0, 122, 204, 0.4)"
							e.currentTarget.style.boxShadow =
								"0 4px 12px rgba(0, 0, 0, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.15)"
						}}
						onMouseLeave={(e) => {
							e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.1)"
							e.currentTarget.style.boxShadow =
								"0 2px 8px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.1)"
						}}
						className="flex items-center gap-2.5 w-full text-sm font-medium cursor-pointer"
						data-testid="auto-approve-settings-button">
						<Settings className="size-4 text-vscode-descriptionForeground" />
						<span>Open Settings</span>
					</button>
				</div>
			</div>
		</div>
	)
}
