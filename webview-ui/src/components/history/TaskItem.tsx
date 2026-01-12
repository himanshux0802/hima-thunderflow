import { memo } from "react"
import type { HistoryItem } from "@roo-code/types"

import { vscode } from "@/utils/vscode"
import { cn } from "@/lib/utils"
import { Checkbox } from "@/components/ui/checkbox"

import TaskItemFooter from "./TaskItemFooter"

interface DisplayHistoryItem extends HistoryItem {
	highlight?: string
}

interface TaskItemProps {
	item: DisplayHistoryItem
	variant: "compact" | "full"
	showWorkspace?: boolean
	isSelectionMode?: boolean
	isSelected?: boolean
	onToggleSelection?: (taskId: string, isSelected: boolean) => void
	onDelete?: (taskId: string) => void
	className?: string
}

const TaskItem = ({
	item,
	variant,
	showWorkspace = false,
	isSelectionMode = false,
	isSelected = false,
	onToggleSelection,
	onDelete,
	className,
}: TaskItemProps) => {
	const handleClick = () => {
		if (isSelectionMode && onToggleSelection) {
			onToggleSelection(item.id, !isSelected)
		} else {
			vscode.postMessage({ type: "showTaskWithId", text: item.id })
		}
	}

	const isCompact = variant === "compact"

	return (
		<div
			key={item.id}
			data-testid={`task-item-${item.id}`}
			className={cn("cursor-pointer group relative overflow-hidden", className)}
			style={{
				background: "linear-gradient(135deg, rgba(30, 30, 30, 0.95) 0%, rgba(40, 40, 40, 0.9) 100%)",
				border: "1px solid rgba(255, 255, 255, 0.1)",
				borderRadius: "16px",
				padding: "12px",
				marginBottom: "8px",
				boxShadow: "0 2px 8px rgba(0, 0, 0, 0.2)",
				transition: "all 0.2s ease",
			}}
			onMouseEnter={(e) => {
				e.currentTarget.style.transform = "translateY(-1px)"
				e.currentTarget.style.boxShadow = "0 4px 12px rgba(0, 0, 0, 0.3)"
				e.currentTarget.style.borderColor = "rgba(0, 122, 204, 0.4)"
			}}
			onMouseLeave={(e) => {
				e.currentTarget.style.transform = "translateY(0)"
				e.currentTarget.style.boxShadow = "0 2px 8px rgba(0, 0, 0, 0.2)"
				e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.1)"
			}}
			onClick={handleClick}>
			{/* Header with status and time */}
			<div className="flex items-center justify-between mb-2">
				<div className="flex items-center gap-2">
					{!isCompact && isSelectionMode && (
						<div
							className="task-checkbox"
							onClick={(e) => {
								e.stopPropagation()
							}}>
							<Checkbox
								checked={isSelected}
								onCheckedChange={(checked: boolean) => onToggleSelection?.(item.id, checked === true)}
								variant="description"
							/>
						</div>
					)}
					<div
						style={{
							width: "6px",
							height: "6px",
							background: "#4ade80",
							borderRadius: "50%",
							boxShadow: "0 0 4px rgba(74, 222, 128, 0.4)",
						}}></div>
					<span style={{ color: "#4ade80", fontSize: "11px", fontWeight: "500" }}>Done</span>
				</div>
				<span style={{ color: "#9ca3af", fontSize: "11px" }}>{new Date(item.ts).toLocaleDateString()}</span>
			</div>

			{/* Task content */}
			<div
				style={{
					color: "#f3f4f6",
					fontSize: "13px",
					fontWeight: "400",
					lineHeight: "1.4",
					marginBottom: "10px",
					display: "-webkit-box",
					WebkitLineClamp: 2,
					WebkitBoxOrient: "vertical",
					overflow: "hidden",
				}}
				data-testid="task-content"
				{...(item.highlight ? { dangerouslySetInnerHTML: { __html: item.highlight } } : {})}>
				{item.highlight ? undefined : item.task}
			</div>

			{/* Workspace info */}
			{showWorkspace && item.workspace && (
				<div style={{ display: "flex", alignItems: "center", gap: "4px", marginBottom: "8px" }}>
					<span className="codicon codicon-folder" style={{ color: "#6b7280", fontSize: "12px" }} />
					<span style={{ color: "#6b7280", fontSize: "12px" }}>{item.workspace}</span>
				</div>
			)}

			{/* Bottom metrics and actions */}
			<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
				<div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
					{item.totalCost && (
						<span
							style={{
								color: "#fbbf24",
								fontSize: "11px",
								fontWeight: "600",
								padding: "2px 6px",
								background: "rgba(251, 191, 36, 0.1)",
								borderRadius: "8px",
							}}>
							${item.totalCost.toFixed(2)}
						</span>
					)}
					<span style={{ color: "#6b7280", fontSize: "10px" }}>#{item.id.slice(-6)}</span>
				</div>
				{!isSelectionMode && (
					<TaskItemFooter
						item={item}
						variant={variant}
						isSelectionMode={isSelectionMode}
						onDelete={onDelete}
					/>
				)}
			</div>
		</div>
	)
}

export default memo(TaskItem)
