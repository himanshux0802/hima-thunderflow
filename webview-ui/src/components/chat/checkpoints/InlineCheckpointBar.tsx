import React, { useState } from "react"
import { cn } from "@/lib/utils"
import { StandardTooltip } from "@/components/ui"

interface InlineCheckpointBarProps {
	checkpoint: {
		id: string
		timestamp: string
		hash?: string
	}
	onViewDiff: () => void
	onRestore: () => void
	className?: string
}

export const InlineCheckpointBar: React.FC<InlineCheckpointBarProps> = ({
	checkpoint,
	onViewDiff,
	onRestore,
	className,
}) => {
	const [showMenu, setShowMenu] = useState(false)

	return (
		<div
			className={cn(
				"relative flex items-center justify-between px-3 py-2 border-t border-b border-vscode-dropdown-border/30 bg-vscode-editor-background/50",
				className,
			)}>
			{/* Left side - checkpoint info */}
			<div className="flex items-center gap-2">
				<div className="w-2 h-2 rounded-full bg-blue-500" />
				<span className="text-xs text-vscode-foreground">💾 Saved • {checkpoint.timestamp}</span>
			</div>

			{/* Right side - action buttons */}
			<div className="flex items-center gap-1">
				<StandardTooltip content="View Changes">
					<button
						onClick={onViewDiff}
						className="p-1 hover:bg-vscode-list-hoverBackground/50 rounded transition-colors">
						<span className="text-xs">≠</span>
					</button>
				</StandardTooltip>

				<StandardTooltip content="Restore Point">
					<button
						onClick={onRestore}
						className="p-1 hover:bg-vscode-list-hoverBackground/50 rounded transition-colors">
						<span className="text-xs">↶</span>
					</button>
				</StandardTooltip>
			</div>
		</div>
	)
}
