import React from "react"
import { cn } from "@/lib/utils"

interface CheckpointTimelineProps {
	checkpoints: Array<{
		id: string
		timestamp: string
		isCurrent?: boolean
	}>
	isCollapsed: boolean
	onToggle: () => void
}

export const CheckpointTimeline: React.FC<CheckpointTimelineProps> = ({ checkpoints, isCollapsed, onToggle }) => {
	if (isCollapsed) return null

	return (
		<div className="w-8 flex flex-col items-center py-2 border-r border-vscode-dropdown-border/30">
			{/* Timeline dots and connections */}
			{checkpoints.map((checkpoint, index) => (
				<div key={checkpoint.id} className="flex flex-col items-center">
					{/* Timeline dot */}
					<div
						className={cn(
							"w-3 h-3 rounded-full border-2 transition-colors",
							checkpoint.isCurrent
								? "bg-blue-500 border-blue-500"
								: "bg-vscode-editor-background border-gray-500",
						)}
					/>

					{/* Connection line */}
					{index < checkpoints.length - 1 && <div className="w-0.5 h-8 bg-gray-500/50 my-1" />}
				</div>
			))}
		</div>
	)
}
