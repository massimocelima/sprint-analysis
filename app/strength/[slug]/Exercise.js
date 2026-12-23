"use client";

import { notFound } from "next/navigation";
import { BALL_GROUP, EXERCISES, GROUPS } from "@/lib/strength";
import { useOwnParam } from "../../bits";
import Drill from "../../drills/Drill";
import { Hero, Muscles, Picture } from "../Figure";

// A strength exercise, in the same layout as a drill.
export default function Exercise() {
  const slug = useOwnParam("slug");
  const e = EXERCISES.find((x) => x.slug === slug);
  if (!e) notFound();
  const group = GROUPS.find((g) => g.name === e.group);
  return (
    <Drill
      kind={`${e.group === BALL_GROUP ? "Soccer" : "Strength"}: ${e.group.toLowerCase()}`}
      back={{ href: "/strength", label: "Strength drills" }}
      name={e.name}
      intro={e.text}
      hero={<Hero exercise={e} />}
      facts={e.facts}
      why={e.why}
      when={group.when}
      know={e.know}
      steps={e.steps.map(({ name, text, moment }) => ({
        name,
        text,
        picture: <Picture exercise={e} moment={moment} title={`${e.name}: ${name}`} />,
      }))}
      say={e.say}
      fixes={e.fixes}
      muscles={{ list: e.muscles, picture: <Muscles names={e.muscles.map(([muscle]) => muscle)} /> }}
      levels={{
        list: [e.easier, [e.name, "This page."], e.harder],
        here: 1,
        note: "Go up one level when all sets look the same and the last repetition is still clean.",
      }}
      stop={group.stop}
      areas={e.areas}
    />
  );
}
