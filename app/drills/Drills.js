"use client";

import { DRILLS } from "@/lib/drills";
import { PageHeader } from "../bits";
import DrillCard from "./DrillCard";
import DrillPicture from "./DrillPicture";

export default function Drills() {
  return (
    <>
      <PageHeader title="Sprint drills" text="From easy to hard. Click a drill to see the steps and pictures." />
      <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {DRILLS.map(({ title, href, description, areas }) => (
          <DrillCard
            key={href}
            href={href}
            name={title}
            text={description}
            helps={areas.map(([, name]) => name).join(", ")}
          >
            <DrillPicture href={href} />
          </DrillCard>
        ))}
      </ul>
    </>
  );
}
