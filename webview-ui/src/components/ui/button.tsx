import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
	"inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xs text-base font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 cursor-pointer active:opacity-80",
	{
		variants: {
			variant: {
				default:
					"text-white shadow-[0_2px_8px_rgba(0,122,204,0.3)] hover:shadow-[0_4px_12px_rgba(0,122,204,0.4)] [background:linear-gradient(135deg,rgb(0,102,170)_0%,rgb(0,82,140)_100%)] border border-[rgba(0,122,204,0.4)]",
				destructive:
					"text-white shadow-[0_2px_8px_rgba(220,38,38,0.3)] hover:shadow-[0_4px_12px_rgba(220,38,38,0.4)] [background:linear-gradient(135deg,rgb(220,38,38)_0%,rgb(185,28,28)_100%)] border border-[rgba(220,38,38,0.4)]",
				outline:
					"border border-[rgba(255,255,255,0.1)] [background:linear-gradient(135deg,rgba(30,30,30,0.95)_0%,rgba(40,40,40,0.9)_100%)] shadow-[0_2px_8px_rgba(0,0,0,0.2)] hover:border-[rgba(0,122,204,0.4)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.3)]",
				secondary:
					"border border-[rgba(255,255,255,0.1)] [background:linear-gradient(135deg,rgba(30,30,30,0.95)_0%,rgba(40,40,40,0.9)_100%)] shadow-[0_2px_8px_rgba(0,0,0,0.2)] hover:border-[rgba(0,122,204,0.4)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.3)]",
				ghost: "hover:bg-accent hover:text-accent-foreground",
				link: "text-primary underline-offset-4 hover:underline",
				combobox:
					"border border-[rgba(255,255,255,0.1)] [background:linear-gradient(135deg,rgba(30,30,30,0.95)_0%,rgba(40,40,40,0.9)_100%)] shadow-[0_2px_8px_rgba(0,0,0,0.2)] hover:border-[rgba(0,122,204,0.4)] focus-visible:border-vscode-focusBorder text-vscode-dropdown-foreground font-normal",
			},
			size: {
				default: "h-7 px-3",
				sm: "h-6 px-2 text-sm",
				lg: "h-8 px-4 text-lg",
				icon: "h-7 w-7",
			},
		},
		defaultVariants: {
			variant: "default",
			size: "default",
		},
	},
)

export interface ButtonProps
	extends React.ButtonHTMLAttributes<HTMLButtonElement>,
		VariantProps<typeof buttonVariants> {
	asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
	({ className, variant, size, asChild = false, ...props }, ref) => {
		const Comp = asChild ? Slot : "button"
		return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
	},
)
Button.displayName = "Button"

export { Button, buttonVariants }
