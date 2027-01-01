"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { METRICS } from "@/lib/metrics";
import { card, PageHeader } from "../bits";

// Each metric of each test, with links to the drills that help it.
export default function Metrics() {
  return (
    <>
      <PageHeader title="Metrics" text="Find a metric to see the drills that help it. The best drill is first." />
      <nav aria-label="Tests" className="mb-5 flex flex-wrap gap-2">
        {METRICS.map((t) => (
          <Button key={t.id} asChild variant="outline" size="sm">
            <a href={`#${t.id}`}>{t.name}</a>
          </Button>
        ))}
      </nav>
      <div className="space-y-5">
        {METRICS.map((t) => (
          <section key={t.id} id={t.id} className={`${card} scroll-mt-5`}>
            <h2 className="font-display text-2xl leading-tight font-semibold">{t.name}</h2>
            <ul className="mt-4 divide-y border-t">
              {t.metrics.map((m) => (
                <li key={m.key} className="grid gap-x-8 gap-y-3 py-5 last:pb-0 md:grid-cols-[16rem_1fr]">
                  <div className="space-y-1">
                    <h3 className="font-display text-lg leading-tight font-semibold">{m.label}</h3>
                    <p className="text-sm text-muted-foreground">{m.issue}</p>
                  </div>
                  <div className="space-y-3">
                    {!m.groups.length && <p className="text-sm text-muted-foreground">No drill for this yet.</p>}
                    {m.groups.map((g) => (
                      <div key={g.when} className="space-y-1.5">
                        <p className="text-sm font-medium">{g.when}</p>
                        <ul className="flex flex-wrap gap-2">
                          {g.drills.map((d) => (
                            <li key={d.slug}>
                              <Button asChild variant="outline" size="sm">
                                <Link href={d.href}>{d.title}</Link>
                              </Button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
