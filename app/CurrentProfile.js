"use client";

import { ChevronsUpDown, Plus } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSidebar } from "@/components/ui/sidebar";
import { shows } from "@/lib/profile";
import { listProfiles } from "@/lib/store";
import { Loading, Problem, ProfilePhoto } from "./bits";
import Runner from "./Runner";

const CHOSEN = "profile"; // the chosen profile's id, kept in this browser

// { profiles, profile (the chosen one), error, select(id), reload() }. profiles is undefined while it loads.
const ProfilesContext = createContext(null);
export const useProfiles = () => useContext(ProfilesContext);

export function ProfilesProvider({ ownName, children }) {
  const [{ profiles, error }, setState] = useState({});
  const [chosen, setChosen] = useState(() => localStorage.getItem(CHOSEN));

  const reload = useCallback(
    () =>
      listProfiles(ownName).then(
        (found) => setState({ profiles: found }),
        (e) => setState({ error: e.message }),
      ),
    [ownName],
  );
  useEffect(() => {
    reload();
  }, [reload]);

  const select = (id) => {
    localStorage.setItem(CHOSEN, id);
    setChosen(id);
  };
  const profile = profiles?.find((p) => p.id === chosen) ?? profiles?.[0];
  return <ProfilesContext value={{ profiles, profile, error, select, reload }}>{children}</ProfilesContext>;
}

// For pages that show one profile's data. Without a profile, it asks for the first one.
export function WithProfile({ children }) {
  const { profiles, error } = useProfiles();
  if (error) return <Problem>{error}</Problem>;
  if (!profiles) return <Loading />;
  return profiles.length ? children : <FirstProfile />;
}

export function FirstProfile() {
  return (
    <section className="grid items-center gap-8 rounded-xl bg-sidebar p-6 text-sidebar-foreground sm:p-10 lg:grid-cols-[1fr_1.2fr]">
      <div className="space-y-5">
        <h1 className="font-display text-4xl leading-none font-semibold text-balance text-white">
          Add your first profile
        </h1>
        <p>Make one profile for each athlete you coach, or just one for yourself. Each sprint belongs to a profile.</p>
        <Button
          asChild
          size="lg"
          className="bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary/90"
        >
          <Link href="/profiles/new">
            <Plus /> Add profile
          </Link>
        </Button>
      </div>
      <Runner className="w-full text-sidebar-primary" />
    </section>
  );
}

export function ProfileSwitcher() {
  const { profiles, profile, select } = useProfiles();
  const { setOpenMobile } = useSidebar();
  const path = usePathname();
  const router = useRouter();
  if (!profile) return null;

  function onSelect(id) {
    select(id);
    setOpenMobile(false);
    // these pages follow the choice, the others do not show it. A test can be off for the new profile.
    const follows = /^\/(overview|acceleration|acceleration\/new|progress.*|planning)$/.test(path);
    if (
      !follows ||
      !shows(
        profiles.find((p) => p.id === id),
        path,
      )
    )
      router.push("/overview");
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Profile: ${profile.name}. Change profile`}
        className="flex w-full items-center gap-3 rounded-lg border border-sidebar-border bg-sidebar-accent/50 p-2 text-left text-sm transition-colors outline-none hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-sidebar-ring"
      >
        <ProfilePhoto profile={profile} className="size-9 text-lg" />
        <span className="min-w-0 flex-1">
          <span className="block text-xs leading-tight">Profile</span>
          <span className="block truncate font-medium text-white">{profile.name}</span>
        </span>
        <ChevronsUpDown aria-hidden className="size-4 shrink-0" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="max-h-80 w-(--radix-dropdown-menu-trigger-width)">
        <DropdownMenuRadioGroup value={profile.id} onValueChange={onSelect}>
          {profiles.map((p) => (
            <DropdownMenuRadioItem key={p.id} value={p.id}>
              <ProfilePhoto profile={p} className="size-6 text-sm" />
              <span className="truncate">{p.name}</span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/profiles/new" onClick={() => setOpenMobile(false)}>
            <Plus /> Add profile
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
