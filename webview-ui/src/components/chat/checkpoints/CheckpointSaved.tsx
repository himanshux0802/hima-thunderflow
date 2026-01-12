import { useMemo, useRef, useState, useEffect } from "react"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import { StandardTooltip } from "@/components/ui"

import { CheckpointMenu } from "./CheckpointMenu"
import { checkpointSchema } from "./schema"

type CheckpointSavedProps = {
	ts: number
	commitHash: string
	currentHash?: string
	checkpoint?: Record<string, unknown>
	showTopLine?: boolean
	showBottomLine?: boolean
}

export const CheckpointSaved = ({
	checkpoint,
	showTopLine = false,
	showBottomLine = false,
	...props
}: CheckpointSavedProps) => {
	const { t } = useTranslation()
	const isCurrent = props.currentHash === props.commitHash
	const [isPopoverOpen, setIsPopoverOpen] = useState(false)
	const [isClosing, setIsClosing] = useState(false)
	const closeTimer = useRef<number | null>(null)

	useEffect(() => {
		return () => {
			if (closeTimer.current) {
				window.clearTimeout(closeTimer.current)
				closeTimer.current = null
			}
		}
	}, [])

	const handlePopoverOpenChange = (open: boolean) => {
		setIsPopoverOpen(open)
		if (open) {
			setIsClosing(false)
			if (closeTimer.current) {
				window.clearTimeout(closeTimer.current)
				closeTimer.current = null
			}
		} else {
			setIsClosing(true)
			closeTimer.current = window.setTimeout(() => {
				setIsClosing(false)
				closeTimer.current = null
			}, 200) // keep menu visible briefly to avoid popover jump
		}
	}

	const menuVisible = isPopoverOpen || isClosing

	const metadata = useMemo(() => {
		if (!checkpoint) {
			return undefined
		}

		const result = checkpointSchema.safeParse(checkpoint)

		if (!result.success) {
			return undefined
		}

		return result.data
	}, [checkpoint])

	if (!metadata) {
		return null
	}

	// Get current time for display
	const currentTime = new Date().toLocaleTimeString("en-US", {
		hour: "numeric",
		minute: "2-digit",
		hour12: true,
	})

	return (
		<div className="relative">
			{/* Connecting line from above */}
			{showTopLine && <div className="absolute left-1 -top-3 w-px h-8 bg-blue-400" />}

			<div className="group flex items-center justify-between gap-2 py-2">
				<div className="flex items-center gap-2 text-blue-400 whitespace-nowrap">
					<div className="w-2 h-2 rounded-full bg-blue-500" />
					<span className="font-semibold text-sm">Saved changes • {currentTime}</span>
					{isCurrent && <span className="text-blue-300 text-xs">(Current)</span>}
				</div>
				<span
					className="block w-full h-[2px] mx-2"
					style={{
						backgroundImage:
							"linear-gradient(90deg, rgba(59, 130, 246, .65), rgba(59, 130, 246, .65) 80%, rgba(59, 130, 246, 0) 99%)",
					}}></span>

				{/* Action buttons */}
				<div
					data-testid="checkpoint-menu-container"
					className={cn(
						"flex items-center",
						menuVisible ? "opacity-100" : "opacity-0 group-hover:opacity-100",
					)}>
					<CheckpointMenu
						{...props}
						checkpoint={metadata}
						open={isPopoverOpen}
						onOpenChange={handlePopoverOpenChange}
					/>
				</div>
			</div>

			{/* Connecting line going down */}
			{showBottomLine && <div className="absolute left-1 -bottom-3 w-px h-8 bg-blue-400" />}
		</div>
	)
}
