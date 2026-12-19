"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface SeparatorProps extends React.HTMLAttributes<HTMLHRElement> {
  orientation?: "horizontal" | "vertical";
}

const Separator = React.forwardRef<HTMLHRElement, SeparatorProps>(({ className, orientation = "horizontal", ...props }, ref) => (
  <hr
    ref={ref}
    role="separator"
    aria-orientation={orientation}
    className={cn(
      "flex-shrink-0 border-border",
      orientation === "horizontal" ? "h-[1px] w-full" : "w-[1px] h-full",
      className,
    )}
    {...props}
  />
));
Separator.displayName = "Separator";

export { Separator };
