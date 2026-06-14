import { GestaLogo } from "@/components/logo";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 gesta-grid opacity-20"
      />
      <div
        aria-hidden
        className="pointer-events-none fixed left-1/2 top-0 h-[28rem] w-[28rem] -translate-x-1/2 -translate-y-1/3 rounded-full bg-primary/10 blur-[100px]"
      />
      <Link href="/" className="relative mb-8" aria-label="GESTA home">
        <GestaLogo className="h-10 w-auto" />
      </Link>
      <div className="relative w-full max-w-md">{children}</div>
    </div>
  );
}
