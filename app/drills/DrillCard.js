import { ChevronRight } from "lucide-react";
import Link from "next/link";

// One drill or strength exercise in a list. Children: its picture.
export default function DrillCard({ href, name, text, helps, children }) {
  return (
    <li>
      <Link
        href={href}
        className="block h-full overflow-hidden rounded-xl border bg-card shadow-xs transition-colors hover:border-primary/50"
      >
        <div aria-hidden className="bg-sidebar">
          {children}
        </div>
        <div className="space-y-1.5 p-5">
          <h3 className="flex items-center justify-between gap-2 font-display text-xl leading-tight font-semibold">
            {name}
            <ChevronRight aria-hidden className="size-5 shrink-0 text-muted-foreground" />
          </h3>
          <p className="text-sm text-muted-foreground">{text}</p>
          <p className="pt-1 text-sm">
            <span className="text-muted-foreground">Helps with:</span> {helps}
          </p>
        </div>
      </Link>
    </li>
  );
}
