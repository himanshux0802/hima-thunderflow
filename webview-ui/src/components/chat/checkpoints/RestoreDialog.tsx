import React, { useState } from "react"
import { cn } from "@/lib/utils"

interface RestoreDialogProps {
	isOpen: boolean
	onClose: () => void
	onRestore: (mode: "files" | "full") => void
	checkpoint: {
		id: string
		timestamp: string
		hash?: string
	}
}

export const RestoreDialog: React.FC<RestoreDialogProps> = ({ isOpen, onClose, onRestore, checkpoint }) => {
	const [selectedMode, setSelectedMode] = useState<"files" | "full">("files")

	if (!isOpen) return null

	const handleRestore = () => {
		onRestore(selectedMode)
		onClose()
	}

	return (
		<div className="fixed inset-0 z-[999999] flex items-center justify-center">
			{/* Backdrop */}
			<div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

			{/* Dialog */}
			<div className="relative bg-vscode-editor-background border border-vscode-dropdown-border rounded-lg shadow-2xl p-6 max-w-md w-full mx-4">
				<div className="mb-4">
					<h3 className="text-lg font-semibold text-vscode-foreground mb-2">Restore Checkpoint</h3>
					<p className="text-sm text-vscode-descriptionForeground">
						Restore to checkpoint from {checkpoint.timestamp}
					</p>
				</div>

				<div className="space-y-3 mb-6">
					{/* Files Only Option */}
					<label
						className={cn(
							"flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors",
							selectedMode === "files"
								? "border-blue-500 bg-blue-500/10"
								: "border-vscode-dropdown-border hover:bg-vscode-list-hoverBackground/30",
						)}>
						<input
							type="radio"
							name="restoreMode"
							value="files"
							checked={selectedMode === "files"}
							onChange={() => setSelectedMode("files")}
							className="mt-1"
						/>
						<div>
							<div className="font-medium text-vscode-foreground">Files Only</div>
							<div className="text-xs text-vscode-descriptionForeground">
								Restore file changes, keep chat history
							</div>
						</div>
					</label>

					{/* Full Restore Option */}
					<label
						className={cn(
							"flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors",
							selectedMode === "full"
								? "border-blue-500 bg-blue-500/10"
								: "border-vscode-dropdown-border hover:bg-vscode-list-hoverBackground/30",
						)}>
						<input
							type="radio"
							name="restoreMode"
							value="full"
							checked={selectedMode === "full"}
							onChange={() => setSelectedMode("full")}
							className="mt-1"
						/>
						<div>
							<div className="font-medium text-vscode-foreground">Full Restore</div>
							<div className="text-xs text-vscode-descriptionForeground">Files + Chat History</div>
							{selectedMode === "full" && (
								<div className="text-xs text-red-400 mt-1">⚠️ This cannot be undone</div>
							)}
						</div>
					</label>
				</div>

				{/* Actions */}
				<div className="flex justify-end gap-2">
					<button
						onClick={onClose}
						className="px-4 py-2 text-sm text-vscode-foreground hover:bg-vscode-list-hoverBackground/50 rounded transition-colors">
						Cancel
					</button>
					<button
						onClick={handleRestore}
						className="px-4 py-2 text-sm bg-blue-600 text-white hover:bg-blue-700 rounded transition-colors">
						Restore
					</button>
				</div>
			</div>
		</div>
	)
}
