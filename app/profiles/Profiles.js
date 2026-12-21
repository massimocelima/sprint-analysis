"use client";

import { ChevronRight, Plus } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { card, PageHeader, Problem, ProfilePhoto, status } from "../bits";
import { useProfiles } from "../CurrentProfile";
import { TESTS, useLatest } from "../Dashboard";

export default function Profiles() {
  const { profiles, select } = useProfiles();
  const { error, ready, latest } = useLatest();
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
              <TableHead className="h-12 pl-5 sm:pl-6">Name</TableHead>
              <TableHead className="hidden md:table-cell">Level</TableHead>
              {TESTS.map(([name]) => (
                <TableHead key={name} className="text-center whitespace-normal">
                  {name}
                </TableHead>
              ))}
              <TableHead className="w-10">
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
                  <TableCell className="hidden md:table-cell">{level ?? "–"}</TableCell>
                  {ready &&
                    latest(p).map(([t, score], i) => (
                      <TableCell key={i} className="text-center">
                        {/* the latest score; the colour is the status, as in the score circle */}
                        <span
                          className="font-display text-2xl font-semibold"
                          style={{ color: t && status(score).color }}
                          title={t ? `${status(score).label}${t.side ? `, ${t.side} foot` : ""}` : "No test yet"}
                        >
                          {score ?? "–"}
                        </span>
                      </TableCell>
                    ))}
                  <TableCell>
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
