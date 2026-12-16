"use client";

import { ChevronRight, Plus } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { listRecordings, useLoad } from "@/lib/store";
import { card, dateText, PageHeader, Problem, ProfilePhoto, Status } from "../bits";
import { useProfiles } from "../CurrentProfile";

export default function Profiles() {
  const { profiles, select } = useProfiles();
  const { data: recordings, error } = useLoad(listRecordings); // of all profiles, newest first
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
              <TableHead className="hidden sm:table-cell">Sprints</TableHead>
              <TableHead className="hidden sm:table-cell">Last sprint</TableHead>
              <TableHead>Last score</TableHead>
              <TableHead className="w-10">
                <span className="sr-only">Open</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {profiles.map((p) => {
              const { id, name, level } = p;
              const own = recordings?.filter((r) => r.profileId === id);
              const last = own?.[0];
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
                  <TableCell className="hidden sm:table-cell">{own?.length}</TableCell>
                  <TableCell className="hidden sm:table-cell">
                    {own && (last ? dateText(last.createdAt) : "–")}
                  </TableCell>
                  <TableCell>
                    {last && (
                      <span className="flex items-center gap-3">
                        <span className="w-7 font-display text-2xl font-semibold">{last.result.overall ?? "–"}</span>
                        <Status score={last.result.overall} />
                      </span>
                    )}
                    {own && !last && <span className="text-muted-foreground">No sprints yet</span>}
                  </TableCell>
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
