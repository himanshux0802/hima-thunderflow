import { memo } from "react"

import { ToolUseBlock, ToolUseBlockHeader } from "../common/ToolUseBlock"
import { vscode } from "@src/utils/vscode"
import { removeLeadingNonAlphanumeric } from "@src/utils/removeLeadingNonAlphanumeric"

interface FilePermissionItem {
	path: string
	lineSnippet?: string
	isOutsideWorkspace?: boolean
	key: string
	content?: string // full path
}

interface BatchFilePermissionProps {
	files: FilePermissionItem[]
	onPermissionResponse?: (response: { [key: string]: boolean }) => void
	ts: number
}

export const BatchFilePermission = memo(({ files = [], onPermissionResponse, ts }: BatchFilePermissionProps) => {
	// Don't render if there are no files or no response handler
	if (!files?.length || !onPermissionResponse) {
		return null
	}

	return (
		<div className="pt-1">
			<div className="border border-vscode-border rounded-sm overflow-hidden bg-vscode-editor-background">
				{files.map((file, index) => {
					return (
						<div
							key={`${file.path}-${ts}`}
							className={`flex items-center gap-3 px-3 py-2.5 hover:bg-vscode-list-hoverBackground cursor-pointer transition-colors group ${
								index !== files.length - 1 ? "border-b border-vscode-border" : ""
							}`}
							onClick={() => vscode.postMessage({ type: "openFile", text: file.content })}>
							<div className="w-2 h-2 bg-vscode-descriptionForeground rounded-full opacity-50 group-hover:opacity-70 transition-opacity" />
							<div className="flex-1 min-w-0">
								<div className="text-sm font-medium text-vscode-foreground truncate">
									{file.path?.startsWith(".") && <span>.</span>}
									{removeLeadingNonAlphanumeric(file.path ?? "")}
								</div>
								{file.lineSnippet && (
									<div className="text-xs text-vscode-descriptionForeground/70 mt-1 truncate">
										{file.lineSnippet}
									</div>
								)}
							</div>
							<span className="codicon codicon-link-external text-sm text-vscode-descriptionForeground group-hover:text-vscode-foreground transition-colors" />
						</div>
					)
				})}
			</div>
		</div>
	)
})

BatchFilePermission.displayName = "BatchFilePermission"
