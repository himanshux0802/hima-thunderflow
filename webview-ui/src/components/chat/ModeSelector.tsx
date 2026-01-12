import React from "react"
import { Fzf } from "fzf"
import { Check, X, ChevronUp, Settings, Code, MessageCircle, Wrench, Zap, Building2, Bot } from "lucide-react"

import { type ModeConfig, type CustomModePrompts, TelemetryEventName } from "@roo-code/types"

import { type Mode, getAllModes } from "@roo/modes"

import { vscode } from "@/utils/vscode"
import { telemetryClient } from "@/utils/TelemetryClient"
import { cn } from "@/lib/utils"
import { useExtensionState } from "@/context/ExtensionStateContext"
import { useAppTranslation } from "@/i18n/TranslationContext"
import { useRooPortal } from "@/components/ui/hooks/useRooPortal"
import { StandardTooltip } from "@/components/ui"

import { IconButton } from "./IconButton"

const SEARCH_THRESHOLD = 6

interface ModeSelectorProps {
	value: Mode
	onChange: (value: Mode) => void
	disabled?: boolean
	title: string
	triggerClassName?: string
	modeShortcutText: string
	customModes?: ModeConfig[]
	customModePrompts?: CustomModePrompts
	disableSearch?: boolean
}

export const ModeSelector = ({
	value,
	onChange,
	disabled = false,
	title,
	triggerClassName = "",
	modeShortcutText,
	customModes,
	customModePrompts,
	disableSearch = false,
}: ModeSelectorProps) => {
	const [open, setOpen] = React.useState(false)
	const [searchValue, setSearchValue] = React.useState("")
	const searchInputRef = React.useRef<HTMLInputElement>(null)
	const selectedItemRef = React.useRef<HTMLDivElement>(null)
	const scrollContainerRef = React.useRef<HTMLDivElement>(null)
	const panelRef = React.useRef<HTMLDivElement>(null)
	const triggerRef = React.useRef<HTMLButtonElement>(null)
	const portalContainer = useRooPortal("roo-portal")
	const { hasOpenedModeSelector, setHasOpenedModeSelector } = useExtensionState()
	const { t } = useAppTranslation()

	const trackModeSelectorOpened = React.useCallback(() => {
		telemetryClient.capture(TelemetryEventName.MODE_SELECTOR_OPENED)
		if (!hasOpenedModeSelector) {
			setHasOpenedModeSelector(true)
			vscode.postMessage({ type: "hasOpenedModeSelector", bool: true })
		}
	}, [hasOpenedModeSelector, setHasOpenedModeSelector])

	const modes = React.useMemo(() => {
		const allModes = getAllModes(customModes)
		return allModes.map((mode) => ({
			...mode,
			description: customModePrompts?.[mode.slug]?.description ?? mode.description,
		}))
	}, [customModes, customModePrompts])

	const selectedMode = React.useMemo(() => modes.find((mode) => mode.slug === value), [modes, value])

	const nameSearchItems = React.useMemo(() => {
		return modes.map((mode) => ({
			original: mode,
			searchStr: [mode.name, mode.slug].filter(Boolean).join(" "),
		}))
	}, [modes])

	const descriptionSearchItems = React.useMemo(() => {
		return modes.map((mode) => ({
			original: mode,
			searchStr: mode.description || "",
		}))
	}, [modes])

	const nameFzfInstance = React.useMemo(
		() => new Fzf(nameSearchItems, { selector: (item) => item.searchStr }),
		[nameSearchItems],
	)

	const descriptionFzfInstance = React.useMemo(
		() => new Fzf(descriptionSearchItems, { selector: (item) => item.searchStr }),
		[descriptionSearchItems],
	)

	const filteredModes = React.useMemo(() => {
		if (!searchValue) return modes

		const nameMatches = nameFzfInstance.find(searchValue)
		const nameMatchedModes = new Set(nameMatches.map((result) => result.item.original.slug))

		const descriptionMatches = descriptionFzfInstance.find(searchValue)

		const combinedResults = [
			...nameMatches.map((result) => result.item.original),
			...descriptionMatches
				.filter((result) => !nameMatchedModes.has(result.item.original.slug))
				.map((result) => result.item.original),
		]

		return combinedResults
	}, [modes, searchValue, nameFzfInstance, descriptionFzfInstance])

	const onClearSearch = React.useCallback(() => {
		setSearchValue("")
		searchInputRef.current?.focus()
	}, [])

	const handleSelect = React.useCallback(
		(modeSlug: string) => {
			onChange(modeSlug as Mode)
			setOpen(false)
			setSearchValue("")
		},
		[onChange],
	)

	const handleSettingsClick = React.useCallback((e: React.MouseEvent) => {
		e.stopPropagation()
		setOpen(false)
		vscode.postMessage({ type: "switchTab", tab: "modes" })
	}, [])

	const onOpenChange = React.useCallback(
		(isOpen: boolean) => {
			if (isOpen) trackModeSelectorOpened()
			setOpen(isOpen)
			if (!isOpen) {
				setSearchValue("")
			}
		},
		[trackModeSelectorOpened],
	)

	React.useEffect(() => {
		if (open) {
			if (searchInputRef.current) {
				searchInputRef.current.focus()
			}

			requestAnimationFrame(() => {
				if (selectedItemRef.current && scrollContainerRef.current) {
					const container = scrollContainerRef.current
					const item = selectedItemRef.current

					const containerHeight = container.clientHeight
					const itemTop = item.offsetTop
					const itemHeight = item.offsetHeight

					const scrollPosition = itemTop - containerHeight / 2 + itemHeight / 2

					const maxScroll = container.scrollHeight - containerHeight
					const finalScrollPosition = Math.min(Math.max(0, scrollPosition), maxScroll)

					container.scrollTo({
						top: finalScrollPosition,
						behavior: "instant",
					})
				}
			})
		}
	}, [open])

	const showSearch = !disableSearch && modes.length > SEARCH_THRESHOLD

	const instructionText = `${t("chat:modeSelector.description")} ${modeShortcutText}`

	const positionDropdown = React.useCallback(() => {
		if (triggerRef.current && panelRef.current) {
			const triggerRect = triggerRef.current.getBoundingClientRect()
			const viewportWidth = window.innerWidth
			const margin = 10

			let panelWidth = viewportWidth < 500 ? viewportWidth - margin * 2 : 280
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

	return (
		<div className="relative overflow-visible z-[999999]" data-testid="mode-selector-root">
			<StandardTooltip content={title}>
				<button
					ref={triggerRef}
					disabled={disabled}
					onClick={() => onOpenChange(!open)}
					data-testid="mode-selector-trigger"
					style={{
						padding: "6px 12px",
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
						"inline-flex items-center gap-1.5 relative whitespace-nowrap text-xs font-medium",
						"focus:outline-none focus-visible:ring-1 focus-visible:ring-vscode-focusBorder focus-visible:ring-inset",
						disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer",
						triggerClassName,
					)}>
					<div className="w-1 h-1 rounded-full bg-gradient-to-r from-blue-400 to-purple-400 animate-pulse"></div>
					<span className="truncate">{selectedMode?.name || ""}</span>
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
					"left-0 bottom-full mb-2 overflow-hidden max-h-[60vh] overflow-y-auto scrollbar-hide",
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
					<div className="text-sm font-semibold text-vscode-foreground">Select Mode</div>
				</div>

				{showSearch && (
					<div className="mb-3">
						<div className="relative">
							<input
								ref={searchInputRef}
								type="text"
								value={searchValue}
								onChange={(e) => setSearchValue(e.target.value)}
								placeholder="Search modes..."
								className="w-full px-3 py-2 text-xs rounded-lg bg-vscode-input-background border border-vscode-input-border focus:border-vscode-focusBorder focus:outline-none text-vscode-foreground placeholder:text-vscode-descriptionForeground/60"
							/>
							{searchValue && (
								<button
									onClick={onClearSearch}
									className="absolute right-2 top-1/2 -translate-y-1/2 p-1 hover:bg-vscode-toolbar-hoverBackground rounded transition-colors">
									<X className="size-3 text-vscode-descriptionForeground" />
								</button>
							)}
						</div>
					</div>
				)}

				<div className="space-y-1.5 scrollbar-hide" ref={scrollContainerRef}>
					{filteredModes.map((mode, index) => {
						const isSelected = mode.slug === value
						return (
							<div
								key={mode.slug}
								ref={isSelected ? selectedItemRef : null}
								onClick={() => handleSelect(mode.slug)}
								style={{
									padding: "10px",
									borderRadius: "12px",
									background: isSelected
										? "linear-gradient(135deg, rgb(0, 102, 170) 0%, rgb(0, 82, 140) 100%)"
										: "linear-gradient(135deg, rgb(50, 50, 50) 0%, rgb(60, 60, 60) 100%)",
									border: isSelected
										? "1px solid rgba(0, 122, 204, 0.4)"
										: "1px solid rgba(255, 255, 255, 0.1)",
									boxShadow: "0 2px 8px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.1)",
									transition: "all 0.2s ease",
								}}
								onMouseEnter={(e) => {
									e.currentTarget.style.borderColor = "rgba(0, 122, 204, 0.3)"
									e.currentTarget.style.boxShadow = "0 4px 12px rgba(0, 0, 0, 0.2)"
								}}
								onMouseLeave={(e) => {
									if (isSelected) {
										e.currentTarget.style.borderColor = "rgba(0, 122, 204, 0.3)"
									} else {
										e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.05)"
									}
									e.currentTarget.style.boxShadow = "0 2px 8px rgba(0, 0, 0, 0.15)"
								}}
								className="flex items-center justify-between cursor-pointer"
								data-testid="mode-selector-item">
								<div className="flex items-center gap-2.5 flex-1 min-w-0 pr-2">
									<div className="flex items-center justify-center w-6 h-6 rounded text-vscode-descriptionForeground">
										{mode.slug === "code" && <Code className="size-4" />}
										{mode.slug === "ask" && <MessageCircle className="size-4" />}
										{mode.slug === "debug" && <Wrench className="size-4" />}
										{mode.slug === "architect" && <Building2 className="size-4" />}
										{mode.slug === "orchestrator" && <Zap className="size-4" />}
										{!["code", "ask", "debug", "architect", "orchestrator"].includes(mode.slug) && (
											<Bot className="size-4" />
										)}
									</div>
									<div className="min-w-0 flex-1">
										<div className="text-sm font-medium truncate">{mode.name}</div>
										{mode.description && (
											<div className="text-xs text-vscode-descriptionForeground leading-tight line-clamp-1">
												{mode.description}
											</div>
										)}
									</div>
								</div>

								{isSelected && (
									<div className="flex items-center justify-center w-4 h-4 rounded-full bg-vscode-button-background">
										<Check className="size-2.5 text-vscode-button-foreground" />
									</div>
								)}
							</div>
						)
					})}
				</div>

				<div className="border-t border-vscode-dropdown-border/50 pt-3 mt-3">
					<button
						onClick={handleSettingsClick}
						style={{
							padding: "10px 12px",
							borderRadius: "12px",
							background: "linear-gradient(135deg, rgb(50, 50, 50) 0%, rgb(60, 60, 60) 100%)",
							border: "1px solid rgba(255, 255, 255, 0.1)",
							boxShadow: "0 2px 8px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.1)",
							transition: "all 0.2s ease",
						}}
						onMouseEnter={(e) => {
							e.currentTarget.style.borderColor = "rgba(0, 122, 204, 0.3)"
							e.currentTarget.style.boxShadow = "0 4px 12px rgba(0, 0, 0, 0.2)"
						}}
						onMouseLeave={(e) => {
							e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.05)"
							e.currentTarget.style.boxShadow = "0 2px 8px rgba(0, 0, 0, 0.15)"
						}}
						className="flex items-center gap-2.5 w-full text-sm font-medium cursor-pointer"
						data-testid="mode-settings-button">
						<Settings className="size-4 text-vscode-descriptionForeground" />
						<span>Mode Settings</span>
					</button>
				</div>
			</div>
		</div>
	)
}
