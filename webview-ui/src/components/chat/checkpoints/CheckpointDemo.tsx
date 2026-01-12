import React, { useState } from "react"
import { CheckpointChatView, RestoreDialog, DiffViewer } from "./index"

// Demo component showing how to use the checkpoint system
export const CheckpointDemo: React.FC = () => {
	const [showRestoreDialog, setShowRestoreDialog] = useState(false)
	const [showDiffViewer, setShowDiffViewer] = useState(false)
	const [selectedCheckpoint, setSelectedCheckpoint] = useState<string | null>(null)

	// Mock data
	const mockCheckpoints = [
		{
			id: "cp1",
			timestamp: "2:34 PM",
			hash: "abc123",
			messageIndex: 2,
			isCurrent: false,
		},
		{
			id: "cp2",
			timestamp: "2:41 PM",
			hash: "def456",
			messageIndex: 5,
			isCurrent: true,
		},
	]

	const mockChanges = [
		{
			file: "login.html",
			type: "modified" as const,
			lines: [
				{ type: "unchanged" as const, content: '<form class="login-form">', lineNumber: 12 },
				{ type: "added" as const, content: '  <input type="email" required>', lineNumber: 13 },
				{ type: "added" as const, content: '  <span class="error"></span>', lineNumber: 14 },
				{ type: "unchanged" as const, content: "</form>", lineNumber: 15 },
			],
		},
		{
			file: "validation.js",
			type: "added" as const,
			lines: [
				{ type: "added" as const, content: "function validateEmail(email) {", lineNumber: 1 },
				{
					type: "added" as const,
					content: "  return /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)",
					lineNumber: 2,
				},
				{ type: "added" as const, content: "}", lineNumber: 3 },
			],
		},
	]

	const handleViewDiff = (checkpointId: string) => {
		setSelectedCheckpoint(checkpointId)
		setShowDiffViewer(true)
	}

	const handleRestore = (checkpointId: string) => {
		setSelectedCheckpoint(checkpointId)
		setShowRestoreDialog(true)
	}

	const handleRestoreConfirm = (mode: "files" | "full") => {
		console.log(`Restoring checkpoint ${selectedCheckpoint} with mode: ${mode}`)
		// Here you would call the actual restore function
		// vscode.postMessage({ type: "checkpointRestore", payload: { checkpointId: selectedCheckpoint, mode } })
	}

	// Mock chat messages
	const chatMessages = [
		<div key="msg1" className="p-3 border-b border-vscode-dropdown-border/30">
			<div className="text-sm font-medium text-vscode-foreground mb-1">👤 User:</div>
			<div className="text-sm text-vscode-foreground">"Create a login form"</div>
		</div>,
		<div key="msg2" className="p-3 border-b border-vscode-dropdown-border/30">
			<div className="text-sm font-medium text-vscode-foreground mb-1">🤖 AI:</div>
			<div className="text-sm text-vscode-foreground">I'll create a login form for you...</div>
		</div>,
		<div key="msg3" className="p-3 border-b border-vscode-dropdown-border/30">
			<div className="text-xs text-vscode-descriptionForeground">
				📁 Created: login.html
				<br />
				📝 Created: styles.css
			</div>
		</div>,
		<div key="msg4" className="p-3 border-b border-vscode-dropdown-border/30">
			<div className="text-sm font-medium text-vscode-foreground mb-1">👤 User:</div>
			<div className="text-sm text-vscode-foreground">"Add validation"</div>
		</div>,
		<div key="msg5" className="p-3 border-b border-vscode-dropdown-border/30">
			<div className="text-sm font-medium text-vscode-foreground mb-1">🤖 AI:</div>
			<div className="text-sm text-vscode-foreground">Adding form validation...</div>
		</div>,
		<div key="msg6" className="p-3">
			<div className="text-xs text-vscode-descriptionForeground">
				✏️ Modified: login.html
				<br />
				📝 Created: validation.js
			</div>
		</div>,
	]

	const currentCheckpoint = mockCheckpoints.find((cp) => cp.id === selectedCheckpoint)

	return (
		<div className="h-screen bg-vscode-editor-background">
			<CheckpointChatView checkpoints={mockCheckpoints} onViewDiff={handleViewDiff} onRestore={handleRestore}>
				{chatMessages}
			</CheckpointChatView>

			{/* Restore Dialog */}
			{showRestoreDialog && currentCheckpoint && (
				<RestoreDialog
					isOpen={showRestoreDialog}
					onClose={() => setShowRestoreDialog(false)}
					onRestore={handleRestoreConfirm}
					checkpoint={currentCheckpoint}
				/>
			)}

			{/* Diff Viewer */}
			{showDiffViewer && currentCheckpoint && (
				<DiffViewer
					isOpen={showDiffViewer}
					onClose={() => setShowDiffViewer(false)}
					changes={mockChanges}
					checkpoint={currentCheckpoint}
				/>
			)}
		</div>
	)
}
