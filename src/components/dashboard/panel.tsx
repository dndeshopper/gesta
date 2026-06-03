import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function Panel({
  className,
  hover = false,
  ...props
}: ComponentProps<"div"> & { hover?: boolean }) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-border/60 bg-card/60 backdrop-blur-md shadow-[0_8px_32px_-12px_rgba(0,0,0,0.45)]",
        hover &&
          "transition-all duration-300 hover:border-primary/30 hover:shadow-[0_12px_40px_-12px_hsl(180_51%_40%/0.25)]",
        className
      )}
      {...props}
    />
  );
}

export function ModuleHeader({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="mb-6">
      <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{description}</p>
    </div>
  );
}
