"use client";

import { ChevronRight, Plus } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { shows } from "@/lib/profile";
import { card, PageHeader, Problem, ProfilePhoto, status } from "../bits";
import { useProfiles } from "../CurrentProfile";
import { columnsOf, TESTS, useLatest } from "../Dashboard";

export default function Profiles() {
  const { profiles, select } = useProfiles();
  const { error, ready, latest } = useLatest();
  const columns = columnsOf(profiles);
  return (
    <>
      <PageHeader title="Profiles" text="One profile for each athlete. Open one to change the details.">
        <Button asChild>
          <Link href="/profiles/new">
            <Plus /> Add profile
          </Link>
        </Button>
      </PageHeader>
      {error && <Problem>{error}</Problem>}
      <section className={`${card} p-0! sm:p-0!`}>
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="h-20 pl-5 sm:pl-6">Name</TableHead>
              <TableHead className="hidden xl:table-cell">Level</TableHead>
              {columns.map(([name, parts]) => (
                <TableHead key={name} className="px-1 text-center whitespace-normal">
                  {name}
                  {parts.length > 1 && (
                    <span className="block text-xs font-normal text-muted-foreground">
                      {parts.map((i) => TESTS[i][3]).join(" / ")}
                    </span>
                  )}
                </TableHead>
              ))}
              <TableHead className="w-6 px-1">
                <span className="sr-only">Open</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {profiles.map((p) => {
              const { id, name, level } = p;
              return (
                <TableRow key={id} className="relative h-16 tabular-nums">
                  <TableCell className="pl-5 sm:pl-6">
                    {/* the link covers the whole row */}
                    <Link
                      href={`/profiles/${id}`}
                      onClick={() => select(id)}
                      className="flex items-center gap-3 font-medium after:absolute after:inset-0"
                    >
                      <ProfilePhoto profile={p} className="size-10 text-xl" />
                      <span className="max-w-32 truncate sm:max-w-64">{name}</span>
                    </Link>
                  </TableCell>
                  <TableCell className="hidden xl:table-cell">{level ?? "–"}</TableCell>
                  {ready &&
                    columns.map(([name, parts]) => (
                      <TableCell key={name} className="px-1 text-center whitespace-nowrap">
                        {!shows(p, TESTS[parts[0]][1]) ? (
                          <span className="sr-only">Off</span>
                        ) : (
                          parts.map((i, k) => {
                            const [t, score] = latest(p)[i];
                            return (
                              <span key={i}>
                                {k > 0 && <span className="px-0.5 text-muted-foreground">/</span>}
                                {/* the latest score; the colour is the status, as in the score circle */}
                                <span
                                  className="font-display text-2xl font-semibold"
                                  style={{ color: t && status(score).color }}
                                  title={[TESTS[i][3], t ? status(score).label : "no test yet"]
                                    .filter(Boolean)
                                    .join(": ")}
                                >
                                  {score ?? "–"}
                                </span>
                              </span>
                            );
                          })
                        )}
                      </TableCell>
                    ))}
                  <TableCell className="px-1">
                    <ChevronRight aria-hidden className="size-4 text-muted-foreground" />
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </section>
    </>
  );
}
