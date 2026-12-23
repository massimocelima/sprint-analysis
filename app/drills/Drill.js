"use client";

import { ArrowLeft, Check, ChevronRight, CirclePlay, Footprints, Repeat, Ruler, Timer, X } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { groupOfPage } from "@/lib/drillGroups";
import { ALL, drillPage } from "@/lib/drills";
import { shows } from "@/lib/profile";
import { card } from "../bits";
import { useProfiles } from "../CurrentProfile";

// The page about one drill or strength exercise. Each gives its own words and pictures; see wall-lean-knee-drive for an
// example. A part that gets nothing (setup, compare, coach) does not show.
export default function Drill({
  name,
  intro,
  hero, // the wide picture at the top
  video = ALL.find((d) => d.title === name).video, // { href, title, by, length }: an example on YouTube, by someone else
  facts, // { need, amount, rest, speed }
  why,
  when,
  know,
  setup, // { list, caption, table: [[who, size]], note, picture }
  steps, // [{ name, text, picture }]; 5 fill the grid, with the words to say as number 6
  say,
  compare, // [{ wrong: { text, picture }, right: the same }]
  fixes, // [[mistake, fix]]
  coach, // { views: [[from where, [questions]]], note }
  muscles, // { list: [[muscle, what it does]], picture }
  levels, // { list: [[name, text]], here: the index of this drill, note }; a name with its own page links to it
  stop,
  areas = ALL.find((d) => d.title === name).areas, // what gets better: see areasOf
}) {
  const { profile } = useProfiles();
  const group = groupOfPage(ALL.find((d) => d.title === name).href);
  const links = areas.filter(([href]) => shows(profile, href)); // not to the tests that are off
  return (
    <div className="space-y-5">
      <Button asChild variant="outline" size="sm">
        <Link href={group.href}>
          <ArrowLeft /> {group.name}
        </Link>
      </Button>

      <header className="overflow-hidden rounded-xl bg-sidebar text-sidebar-foreground">
        <div className="space-y-3 p-5 sm:p-8 sm:pb-2">
          <p className="text-sm font-medium text-sidebar-primary">{group.name}</p>
          <h1 className="font-display text-4xl leading-none font-semibold text-balance text-white sm:text-5xl">
            {name}
          </h1>
          <p className="max-w-xl">{intro}</p>
          {video && (
            <Button asChild variant="secondary" size="sm" className="h-auto min-h-8 whitespace-normal">
              <a href={video.href} target="_blank" rel="noopener noreferrer">
                <CirclePlay /> Watch an example: {video.title} ({video.by}, {video.length}, on YouTube)
              </a>
            </Button>
          )}
        </div>
        {hero}
        <dl className="grid grid-cols-2 gap-px border-t border-sidebar-border bg-sidebar-border lg:grid-cols-4">
          {[
            [Ruler, "You need", facts.need],
            [Repeat, "How much", facts.amount],
            [Timer, "Rest", facts.rest],
            [Footprints, "Speed", facts.speed],
          ].map(([Icon, label, value]) => (
            <div key={label} className="flex items-center gap-3 bg-sidebar p-4 sm:px-6">
              <Icon aria-hidden className="hidden size-5 shrink-0 text-sidebar-primary sm:block" />
              <div>
                <dt className="text-xs">{label}</dt>
                <dd className="font-display text-lg leading-tight font-semibold text-white">{value}</dd>
              </div>
            </div>
          ))}
        </dl>
      </header>
      <p className="text-sm text-muted-foreground">
        Does your session give other numbers? Then use the numbers from your session.
      </p>

      <div className="grid gap-5 md:grid-cols-3">
        <Note title="Why do it?">{why}</Note>
        <Note title="When?">{when}</Note>
        <Note title="Good to know">{know}</Note>
      </div>

      {setup && (
        <section className={`${card} grid items-center gap-6 lg:grid-cols-[1fr_1.6fr]`}>
          <div className="space-y-3">
            <H2>Set it up</H2>
            <ul className="list-disc space-y-1.5 pl-5 text-sm">
              {setup.list.map((text) => (
                <li key={text}>{text}</li>
              ))}
            </ul>
            <table className="w-full text-sm">
              <caption className="pb-1.5 text-left font-medium">{setup.caption}</caption>
              <tbody>
                {setup.table.map(([who, size]) => (
                  <tr key={who} className="border-t">
                    <th className="py-1.5 pr-3 text-left font-normal text-muted-foreground">{who}</th>
                    <td className="py-1.5 text-right font-medium whitespace-nowrap">{size}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="text-sm text-muted-foreground">{setup.note}</p>
          </div>
          <div className="overflow-hidden rounded-lg bg-sidebar">{setup.picture}</div>
        </section>
      )}

      <section className="space-y-4 pt-3">
        <H2>Step by step</H2>
        <ol className={`grid gap-5 sm:grid-cols-2 ${steps.length === 3 ? "xl:grid-cols-4" : "xl:grid-cols-3"}`}>
          {steps.map((step, i) => (
            <li key={step.name} className="overflow-hidden rounded-xl border bg-card shadow-xs">
              <div className="relative bg-sidebar">
                {step.picture}
                <span className="absolute top-3 left-3 grid size-9 place-items-center rounded-full bg-sidebar-primary font-display text-xl font-semibold text-sidebar-primary-foreground">
                  {i + 1}
                </span>
              </div>
              <div className="space-y-1.5 p-5">
                <h3 className="font-display text-xl leading-tight font-semibold">{step.name}</h3>
                <p className="text-sm text-muted-foreground">{step.text}</p>
              </div>
            </li>
          ))}
          <li className="flex flex-col justify-center gap-3 rounded-xl bg-primary p-6 text-primary-foreground">
            <p className="text-sm">Say this in your head</p>
            <p className="font-display text-4xl leading-[1.05] font-semibold text-balance">{say}</p>
          </li>
        </ol>
      </section>

      {compare && (
        <section className="space-y-4 pt-3">
          <H2>Right and wrong</H2>
          <div className="grid gap-5 lg:grid-cols-2">
            {compare.map((pair) => (
              <Compare key={pair.wrong.text} {...pair} />
            ))}
          </div>
        </section>
      )}

      <div className={`grid gap-5 ${coach ? "lg:grid-cols-2" : ""}`}>
        <section className={card}>
          <H2>{compare ? "More mistakes" : "Mistakes"}, and how to fix them</H2>
          <dl className="mt-3 text-sm">
            {fixes.map(([mistake, fix]) => (
              <div key={mistake} className="border-t py-2.5 first:border-t-0">
                <dt className="font-medium">{mistake}</dt>
                <dd className="text-muted-foreground">{fix}</dd>
              </div>
            ))}
          </dl>
        </section>
        {coach && (
          <section className={`${card} space-y-4`}>
            <H2>For the coach: where to look</H2>
            {coach.views.map(([from, questions]) => (
              <div key={from} className="space-y-1.5 text-sm">
                <h3 className="font-medium">{from}</h3>
                <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
                  {questions.map((q) => (
                    <li key={q}>{q}</li>
                  ))}
                </ul>
              </div>
            ))}
            <p className="border-t pt-4 text-sm text-muted-foreground">{coach.note}</p>
          </section>
        )}
      </div>

      <section className={`${card} grid items-center gap-6 lg:grid-cols-[1fr_1.6fr]`}>
        <div className="space-y-3">
          <H2>Muscles that work</H2>
          <ul className="space-y-1.5 text-sm">
            {muscles.list.map(([muscle, work]) => (
              <li key={muscle}>
                <b className="font-medium">{muscle}:</b> {work}
              </li>
            ))}
          </ul>
        </div>
        <div className="overflow-hidden rounded-lg bg-sidebar">{muscles.picture}</div>
      </section>

      <section className="space-y-4 pt-3">
        <H2>From easy to hard</H2>
        <ol className={`grid gap-3 sm:grid-cols-3 ${levels.list.length > 3 ? "xl:grid-cols-6" : ""}`}>
          {levels.list.map(([level, text], i) => {
            const page = drillPage(level);
            const href = page !== drillPage(name) && page;
            return (
              <li
                key={level}
                aria-current={i === levels.here ? "step" : undefined}
                className="relative rounded-xl border bg-card p-4 has-[a]:transition-colors has-[a]:hover:border-primary/50 text-sm shadow-xs aria-[current=step]:border-primary aria-[current=step]:bg-primary aria-[current=step]:text-primary-foreground"
              >
                <p className="flex items-center justify-between text-xs opacity-80">
                  Level {i + 1}
                  {href && <ChevronRight aria-hidden className="size-4" />}
                </p>
                <h3 className="font-display text-lg leading-tight font-semibold">
                  {href ? (
                    // the link covers the whole card
                    <Link href={href} className="text-primary after:absolute after:inset-0 after:rounded-xl">
                      {level}
                    </Link>
                  ) : (
                    level
                  )}
                </h3>
                <p className="mt-1 opacity-80">{text}</p>
              </li>
            );
          })}
        </ol>
        <p className="text-sm text-muted-foreground">{levels.note}</p>
      </section>

      <section className={`${card} border-l-4 border-l-(--warning)`}>
        <H2>Stop if it hurts</H2>
        <p className="mt-1.5 text-sm text-muted-foreground">{stop}</p>
      </section>

      {links.length > 0 && (
        <section className={card}>
          <H2>What gets better</H2>
          <p className="mt-1 mb-4 text-sm text-muted-foreground">Look at these areas in Progress after a few weeks.</p>
          <div className="flex flex-wrap gap-2">
            {links.map(([area, title, metrics]) => (
              <Button key={area} asChild variant="outline" className="h-auto min-h-9 shrink whitespace-normal">
                <Link href={area}>
                  {[title, metrics.filter((m) => m !== title.toLowerCase()).join(", ")].filter(Boolean).join(": ")}
                </Link>
              </Button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

const H2 = ({ children }) => <h2 className="font-display text-2xl leading-tight font-semibold">{children}</h2>;

function Note({ title, children }) {
  return (
    <section className={card}>
      <h2 className="font-display text-xl leading-tight font-semibold">{title}</h2>
      <p className="mt-1.5 text-sm text-muted-foreground">{children}</p>
    </section>
  );
}

function Compare({ wrong, right }) {
  return (
    <div className="grid grid-cols-2 overflow-hidden rounded-xl border bg-card shadow-xs">
      {[
        { ...wrong, label: "Wrong", icon: X, color: "bg-(--critical)" },
        { ...right, label: "Right", icon: Check, color: "bg-(--good)" },
      ].map(({ label, icon: Icon, color, text, picture }) => (
        <figure key={label} className="border-l first:border-l-0">
          <div className="bg-sidebar">{picture}</div>
          <figcaption className="space-y-1.5 p-4 text-sm">
            <p className="flex items-center gap-2 font-medium">
              <span className={`grid size-5 place-items-center rounded-full text-white ${color}`}>
                <Icon aria-hidden className="size-3" strokeWidth={4} />
              </span>
              {label}
            </p>
            <p className="text-muted-foreground">{text}</p>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
