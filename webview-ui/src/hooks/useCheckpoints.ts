import { useState, useCallback } from "react"
import { vscode } from "@/utils/vscode"

export interface Checkpoint {
	id: string
	timestamp: string
	hash?: string
	messageIndex: number
	isCurrent?: boolean
}

export interface CheckpointChange {
	file: string
	type: "added" | "removed" | "modified"
	lines: Array<{
		type: "added" | "removed" | "unchanged"
		content: string
		lineNumber?: number
	}>
}

export const useCheckpoints = () => {
	const [checkpoints, setCheckpoints] = useState<Checkpoint[]>([])
	const [isTimelineCollapsed, setIsTimelineCollapsed] = useState(false)

	const addCheckpoint = useCallback((checkpoint: Omit<Checkpoint, "id">) => {
		const newCheckpoint: Checkpoint = {
			...checkpoint,
			id: `cp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
		}

		setCheckpoints((prev) => {
			// Mark all previous checkpoints as not current
			const updated = prev.map((cp) => ({ ...cp, isCurrent: false }))
			// Add new checkpoint as current
			return [...updated, { ...newCheckpoint, isCurrent: true }]
		})

		return newCheckpoint.id
	}, [])

	const viewDiff = useCallback((checkpointId: string) => {
		vscode.postMessage({
			type: "checkpointDiff",
			payload: { checkpointId },
		})
	}, [])

	const restoreCheckpoint = useCallback((checkpointId: string, mode: "files" | "full") => {
		vscode.postMessage({
			type: "checkpointRestore",
			payload: { checkpointId, mode },
		})
	}, [])

	const toggleTimeline = useCallback(() => {
		setIsTimelineCollapsed((prev) => !prev)
	}, [])

	const getCurrentCheckpoint = useCallback(() => {
		return checkpoints.find((cp) => cp.isCurrent)
	}, [checkpoints])

	const getCheckpointById = useCallback(
		(id: string) => {
			return checkpoints.find((cp) => cp.id === id)
		},
		[checkpoints],
	)

	return {
		checkpoints,
		isTimelineCollapsed,
		addCheckpoint,
		viewDiff,
		restoreCheckpoint,
		toggleTimeline,
		getCurrentCheckpoint,
		getCheckpointById,
		setCheckpoints,
	}
}
