import * as React from "react"

import { cn } from "@/lib/utils"

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
	({ className, type, ...props }, ref) => {
		return (
			<input
				type={type}
				className={cn(
					"flex w-full text-vscode-input-foreground rounded-xl px-3 py-1 text-base transition-all file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus:outline-0 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 [background:linear-gradient(135deg,rgba(30,30,30,0.95)_0%,rgba(40,40,40,0.9)_100%)] border border-[rgba(255,255,255,0.1)] shadow-[inset_0_2px_4px_rgba(0,0,0,0.3)] focus-visible:border-[rgba(0,122,204,0.4)] focus-visible:shadow-[0_0_12px_rgba(0,122,204,0.3)]",
					className,
				)}
				ref={ref}
				{...props}
			/>
		)
	},
)
Input.displayName = "Input"

export { Input }
