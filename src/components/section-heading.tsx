import { Badge } from "@/components/ui/badge";
import { FadeUp } from "@/components/motion";
import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  badge?: string;
  title: string;
  description?: string;
  className?: string;
  align?: "left" | "center";
};

export function SectionHeading({
  badge,
  title,
  description,
  className,
  align = "center",
}: SectionHeadingProps) {
  return (
    <FadeUp
      className={cn(
        "mx-auto mb-12 max-w-2xl",
        align === "center" && "text-center",
        className
      )}
    >
      {badge && (
        <Badge variant="outline" className="mb-4 border-primary/40 text-primary">
          {badge}
        </Badge>
      )}
      <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h2>
      {description && (
        <p className="mt-4 text-muted-foreground">{description}</p>
      )}
    </FadeUp>
  );
}
