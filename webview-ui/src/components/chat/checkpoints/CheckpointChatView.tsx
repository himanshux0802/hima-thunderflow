import React, { useState } from "react"
import { cn } from "@/lib/utils"
import { CheckpointTimeline } from "./CheckpointTimeline"
import { InlineCheckpointBar } from "./InlineCheckpointBar"

interface CheckpointChatViewProps {
	children: React.ReactNode
	checkpoints: Array<{
		id: string
		timestamp: string
		hash?: string
		messageIndex: number
		isCurrent?: boolean
	}>
	onViewDiff: (checkpointId: string) => void
	onRestore: (checkpointId: string) => void
	className?: string
}

export const CheckpointChatView: React.FC<CheckpointChatViewProps> = ({
	children,
	checkpoints,
	onViewDiff,
	onRestore,
	className,
}) => {
	const [isTimelineCollapsed, setIsTimelineCollapsed] = useState(false)

	const toggleTimeline = () => {
		setIsTimelineCollapsed(!isTimelineCollapsed)
	}

	// Convert children to array and insert checkpoint bars
	const childrenArray = React.Children.toArray(children)
	const enhancedChildren: React.ReactNode[] = []

	childrenArray.forEach((child, index) => {
		enhancedChildren.push(child)

		// Check if there's a checkpoint after this message
		const checkpoint = checkpoints.find((cp) => cp.messageIndex === index)
		if (checkpoint) {
			enhancedChildren.push(
				<InlineCheckpointBar
					key={`checkpoint-${checkpoint.id}`}
					checkpoint={checkpoint}
					onViewDiff={() => onViewDiff(checkpoint.id)}
					onRestore={() => onRestore(checkpoint.id)}
				/>,
			)
		}
	})

	return (
		<div className={cn("flex h-full", className)}>
			{/* Timeline Sidebar */}
			<CheckpointTimeline checkpoints={checkpoints} isCollapsed={isTimelineCollapsed} onToggle={toggleTimeline} />

			{/* Main Chat Content */}
			<div className="flex-1 flex flex-col">
				{/* Header with toggle button */}
				<div className="flex items-center justify-between p-2 border-b border-vscode-dropdown-border/30">
					<h3 className="text-sm font-medium text-vscode-foreground">Chat</h3>
					<div className="flex items-center gap-2">
						<button
							onClick={toggleTimeline}
							className="p-1 hover:bg-vscode-list-hoverBackground/50 rounded transition-colors"
							title={isTimelineCollapsed ? "Show Timeline" : "Hide Timeline"}>
							<span className="text-xs">{isTimelineCollapsed ? "▶" : "◀"}</span>
						</button>
						<button className="p-1 hover:bg-vscode-list-hoverBackground/50 rounded transition-colors">
							<span className="text-xs">⚙️</span>
						</button>
						<button className="p-1 hover:bg-vscode-list-hoverBackground/50 rounded transition-colors">
							<span className="text-xs">×</span>
						</button>
					</div>
				</div>

				{/* Chat Messages with Inline Checkpoints */}
				<div className="flex-1 overflow-y-auto">{enhancedChildren}</div>
			</div>
		</div>
	)
}
