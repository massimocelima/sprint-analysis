"use client";

import { notFound } from "next/navigation";
import { DRILL_GROUPS } from "@/lib/drillGroups";
import { ALL } from "@/lib/drills";
import { PageHeader, useOwnParam } from "../bits";
import DrillCard from "./DrillCard";
import DrillPicture from "./DrillPicture";

// The list of drills of one group.
export default function Drills() {
  const slug = useOwnParam("group");
  const group = DRILL_GROUPS.find((g) => g.slug === slug);
  if (!group) notFound();
  return (
    <>
      <PageHeader title={group.name} text={`${group.text} Click a drill to see the steps and pictures.`} />
      <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {group.drills.map((drill) => {
          const { title, href, description, areas } = ALL.find((d) => d.slug === drill);
          return (
            <DrillCard
              key={href}
              href={href}
              name={title}
              text={description}
              helps={areas.map(([, name]) => name).join(", ")}
            >
              <DrillPicture href={href} />
            </DrillCard>
          );
        })}
      </ul>
    </>
  );
}
