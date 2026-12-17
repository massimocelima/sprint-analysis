"use client";

import { EXERCISES, GROUPS } from "@/lib/strength";
import { PageHeader } from "../bits";
import DrillCard from "../drills/DrillCard";
import DrillPicture from "../drills/DrillPicture";

export default function Strength() {
  return (
    <>
      <PageHeader
        title="Strength drills"
        text="Exercises that make your sprint stronger. Click one to see the steps and pictures."
      />
      <div className="space-y-10">
        {GROUPS.map((group) => (
          <section key={group.name} className="space-y-4">
            <div>
              <h2 className="font-display text-2xl leading-tight font-semibold">{group.name}</h2>
              <p className="text-sm text-muted-foreground">{group.text}</p>
            </div>
            <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {EXERCISES.filter((e) => e.group === group.name).map((e) => {
                const href = `/strength/${e.slug}`;
                return (
                  <DrillCard
                    key={href}
                    href={href}
                    name={e.name}
                    text={e.text}
                    helps={e.areas.map(([, name]) => name).join(", ")}
                  >
                    <DrillPicture href={href} />
                  </DrillCard>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
