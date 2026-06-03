import Image from "next/image";
import { cn } from "@/lib/utils";

export function GestaLogo({ className }: { className?: string }) {
  return (
    <Image
      src="/gesta-logo.png"
      alt="GESTA"
      width={423}
      height={241}
      priority
      className={cn("h-12 w-auto object-contain", className)}
    />
  );
}
