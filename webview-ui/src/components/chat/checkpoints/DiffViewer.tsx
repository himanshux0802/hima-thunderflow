import React from "react"
import { cn } from "@/lib/utils"

interface DiffViewerProps {
	isOpen: boolean
	onClose: () => void
	changes: Array<{
		file: string
		type: "added" | "removed" | "modified"
		lines: Array<{
			type: "added" | "removed" | "unchanged"
			content: string
			lineNumber?: number
		}>
	}>
	checkpoint: {
		id: string
		timestamp: string
		hash?: string
	}
}

export const DiffViewer: React.FC<DiffViewerProps> = ({ isOpen, onClose, changes, checkpoint }) => {
	if (!isOpen) return null

	return (
		<div className="fixed inset-0 z-[999999] flex items-center justify-center">
			{/* Backdrop */}
			<div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

			{/* Dialog */}
			<div className="relative bg-vscode-editor-background border border-vscode-dropdown-border rounded-lg shadow-2xl max-w-4xl w-full mx-4 max-h-[80vh] flex flex-col">
				{/* Header */}
				<div className="flex items-center justify-between p-4 border-b border-vscode-dropdown-border">
					<div>
						<h3 className="text-lg font-semibold text-vscode-foreground">Changes</h3>
						<p className="text-sm text-vscode-descriptionForeground">
							Checkpoint from {checkpoint.timestamp}
						</p>
					</div>
					<button
						onClick={onClose}
						className="p-2 hover:bg-vscode-list-hoverBackground/50 rounded transition-colors">
						<span className="text-lg">×</span>
					</button>
				</div>

				{/* Content */}
				<div className="flex-1 overflow-y-auto p-4">
					{changes.length === 0 ? (
						<div className="text-center py-8 text-vscode-descriptionForeground">No changes found</div>
					) : (
						<div className="space-y-6">
							{changes.map((change, index) => (
								<div
									key={index}
									className="border border-vscode-dropdown-border rounded-lg overflow-hidden">
									{/* File header */}
									<div className="bg-vscode-list-hoverBackground/30 px-4 py-2 border-b border-vscode-dropdown-border">
										<div className="flex items-center gap-2">
											<span
												className={cn(
													"w-2 h-2 rounded-full",
													change.type === "added"
														? "bg-green-500"
														: change.type === "removed"
															? "bg-red-500"
															: "bg-blue-500",
												)}
											/>
											<span className="font-medium text-vscode-foreground">{change.file}</span>
											<span className="text-xs text-vscode-descriptionForeground">
												({change.type})
											</span>
										</div>
									</div>

									{/* Diff content */}
									<div className="font-mono text-xs">
										{change.lines.map((line, lineIndex) => (
											<div
												key={lineIndex}
												className={cn(
													"flex items-center px-4 py-1",
													line.type === "added"
														? "bg-green-500/10 text-green-400"
														: line.type === "removed"
															? "bg-red-500/10 text-red-400"
															: "text-vscode-foreground",
												)}>
												<span className="w-8 text-center text-vscode-descriptionForeground">
													{line.type === "added" ? "+" : line.type === "removed" ? "-" : " "}
												</span>
												<span className="w-12 text-center text-vscode-descriptionForeground">
													{line.lineNumber || ""}
												</span>
												<span className="flex-1">{line.content}</span>
											</div>
										))}
									</div>
								</div>
							))}
						</div>
					)}
				</div>

				{/* Footer */}
				<div className="flex justify-end gap-2 p-4 border-t border-vscode-dropdown-border">
					<button
						onClick={onClose}
						className="px-4 py-2 text-sm bg-blue-600 text-white hover:bg-blue-700 rounded transition-colors">
						Close
					</button>
				</div>
			</div>
		</div>
	)
}
