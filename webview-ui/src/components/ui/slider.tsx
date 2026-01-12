import * as React from "react"
import * as SliderPrimitive from "@radix-ui/react-slider"

import { cn } from "@/lib/utils"

const Slider = React.forwardRef<
	React.ElementRef<typeof SliderPrimitive.Root>,
	React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root>
>(({ className, ...props }, ref) => (
	<SliderPrimitive.Root
		ref={ref}
		className={cn("relative flex w-full touch-none select-none items-center", className)}
		{...props}>
		<SliderPrimitive.Track
			className="relative w-full h-[8px] grow overflow-hidden rounded-full"
			style={{
				background: "linear-gradient(135deg, rgba(30, 30, 30, 0.95) 0%, rgba(40, 40, 40, 0.9) 100%)",
				border: "1px solid rgba(255, 255, 255, 0.1)",
				boxShadow: "inset 0 2px 4px rgba(0, 0, 0, 0.3)",
			}}>
			<SliderPrimitive.Range
				className="absolute h-full"
				style={{
					background: "linear-gradient(135deg, rgb(0, 102, 170) 0%, rgb(0, 82, 140) 100%)",
					boxShadow: "0 0 8px rgba(0, 122, 204, 0.4)",
				}}
			/>
		</SliderPrimitive.Track>
		<SliderPrimitive.Thumb
			className="block h-4 w-4 rounded-full transition-all cursor-pointer focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50"
			style={{
				background: "linear-gradient(135deg, rgb(0, 122, 204) 0%, rgb(0, 102, 170) 100%)",
				border: "2px solid rgba(255, 255, 255, 0.3)",
				boxShadow: "0 2px 8px rgba(0, 122, 204, 0.5), 0 0 12px rgba(0, 122, 204, 0.3)",
			}}
		/>
	</SliderPrimitive.Root>
))
Slider.displayName = SliderPrimitive.Root.displayName

export { Slider }
