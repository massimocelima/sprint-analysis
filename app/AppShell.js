"use client";

import { getAdditionalUserInfo, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";
import {
  ArrowDownUp,
  ArrowLeftRight,
  AudioWaveform,
  CalendarDays,
  ChevronRight,
  ChevronsUp,
  ClipboardList,
  Footprints,
  Gauge,
  Goal,
  LayoutDashboard,
  Medal,
  Rainbow,
  Repeat,
  MoveUpRight,
  Ruler,
  LogOut,
  Timer,
  TrafficCone,
  Undo2,
  UsersRound,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { DRILL_GROUPS, groupOfPage } from "@/lib/drillGroups";
import { auth } from "@/lib/firebase";
import { shows } from "@/lib/profile";
import { ProfilesProvider, ProfileSwitcher, useProfiles } from "./CurrentProfile";
import Runner from "./Runner";

const MENU = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/profiles", label: "Profiles", icon: UsersRound },
  {
    label: "Drills",
    icon: TrafficCone,
    sub: DRILL_GROUPS.map(({ href, name }) => ({ href, label: name })),
  },
  { href: "/metrics", label: "Metrics", icon: Ruler },
];
// A test: the item opens its list of results, and its sub menu has its charts over time.
const test = (href, progress) => ({ href, sub: [{ href: progress, label: "Progress" }] });
// About the profile that is chosen in the switcher above them.
const PROFILE_MENU = [
  { href: "/overview", label: "Overview", icon: ClipboardList },
  { href: "/sides", label: "Left against right", icon: ArrowLeftRight },
  { label: "Sprint acceleration", icon: Timer, ...test("/acceleration", "/progress") },
  { label: "Jump", icon: ChevronsUp, ...test("/jumps", "/jumps/progress") },
  { label: "Standing long jump", icon: MoveUpRight, ...test("/long-jump", "/long-jump/progress") },
  { label: "One-leg jump", icon: Footprints, ...test("/one-leg", "/one-leg/progress") },
  { label: "One-leg bridge", icon: Rainbow, ...test("/bridge", "/bridge/progress") },
  { label: "Drop jump", icon: ArrowDownUp, ...test("/drops", "/drops/progress") },
  { label: "10-5 hop test", icon: AudioWaveform, ...test("/hops", "/hops/progress") },
  { label: "Top speed", icon: Gauge, ...test("/flying", "/flying/progress") },
  { label: "Repeat sprints", icon: Repeat, ...test("/repeats", "/repeats/progress") },
  { label: "Change of direction", icon: Undo2, ...test("/turns", "/turns/progress") },
  { label: "Shooting", icon: Goal, ...test("/shots", "/shots/progress") },
  { label: "Sprint times", icon: Medal, ...test("/times", "/times/progress") },
  { href: "/planning", label: "Planning", icon: CalendarDays },
];
const CLOSED = ["auth/popup-closed-by-user", "auth/cancelled-popup-request"]; // the user changed their mind: not an error
// New accounts only when NEXT_PUBLIC_ALLOW_SIGNUPS=true (in .env.local; restart `next dev` after a change).
// ponytail: a check in the browser only. Someone who calls Firebase directly still gets an account that can use only its
// own empty data and the AI routes; for a hard block, turn off sign-ups in Firebase or check user ids on the server.
const SIGNUPS = process.env.NEXT_PUBLIC_ALLOW_SIGNUPS === "true";
let checking = null; // a sign-in that is still being checked: the app waits for it before it shows the user

const UserContext = createContext(null);
export const useUser = () => useContext(UserContext);

// Wrap each page's content in this: it shows only to a signed-in user.
// (The check is here and not around {children} below, because Next.js wants a layout to always show its page.)
export function SignedIn({ children }) {
  return useUser() ? children : null;
}

export default function AppShell({ children }) {
  const [user, setUser] = useState(undefined); // undefined = not known yet, null = signed out
  useEffect(
    () =>
      onAuthStateChanged(auth, async () => {
        await checking?.catch(() => {});
        setUser(auth.currentUser);
      }),
    [],
  );

  return (
    <UserContext value={user}>
      {user ? (
        <ProfilesProvider key={user.uid} ownName={user.displayName ?? "Me"}>
          <SidebarProvider>
            <AppSidebar user={user} />
            <SidebarInset className="min-w-0 bg-background">
              <header className="flex h-14 items-center gap-2 border-b bg-sidebar px-3 text-white md:hidden">
                <SidebarTrigger className="size-9 hover:bg-sidebar-accent hover:text-white" />
                <Brand />
              </header>
              <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-8 sm:py-10">{children}</div>
            </SidebarInset>
          </SidebarProvider>
        </ProfilesProvider>
      ) : (
        <>
          {user === null ? (
            <SignInPage />
          ) : (
            <p role="status" className="m-auto animate-pulse text-sm text-muted-foreground">
              Loading…
            </p>
          )}
          {children}
        </>
      )}
    </UserContext>
  );
}

function Brand() {
  return (
    <span className="flex items-center gap-2.5 font-display text-xl font-semibold tracking-wide text-white">
      {/* three lanes of a track bend */}
      <svg
        viewBox="0 0 24 24"
        className="size-6 text-sidebar-primary"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.4}
        strokeLinecap="round"
        aria-hidden
      >
        <path d="M3 21V13A10 10 0 0 1 13 3h8" />
        <path d="M8.5 21v-7.5a5 5 0 0 1 5-5H21" opacity={0.75} />
        <path d="M14 21v-6a1 1 0 0 1 1-1h6" opacity={0.5} />
      </svg>
      Sprint Analysis
    </span>
  );
}

function Menu({ items }) {
  const pathname = usePathname();
  const path = groupOfPage(pathname)?.href ?? pathname; // a drill's page is under its group
  const { setOpenMobile } = useSidebar();
  const isActive = (href) => (href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`));
  // In a sub menu, only the item with the longest matching address: /flying/progress is not also /flying.
  const subActive = (sub, href) => href === sub.filter((s) => isActive(s.href)).sort((a, b) => b.href.length - a.href.length)[0]?.href;
  // the label of the open sub menu with no page of its own (Drills): at first, the one with the page that shows
  const [open, setOpen] = useState(() => items.find((i) => !i.href && i.sub?.some((s) => isActive(s.href)))?.label ?? null);
  // An item with a page and a sub menu (a test) is the current page when none of its sub items is, and it shows its
  // sub menu while one of its pages shows.
  const here = (href, sub) => isActive(href) && !sub?.some((s) => isActive(s.href));
  const showSub = (href, sub, label) => (href ? isActive(href) || sub.some((s) => isActive(s.href)) : open === label);
  const button = "h-10 gap-3 px-3 data-[active=true]:[&>svg:first-child]:text-sidebar-primary";
  const link = (href) => ({
    href,
    "aria-current": isActive(href) ? "page" : undefined,
    onClick: () => setOpenMobile(false),
  });
  return (
    <SidebarMenu className="gap-1">
      {items.map(({ href, label, icon: Icon, sub }) => (
        <SidebarMenuItem key={label}>
          {sub && !href ? (
            // closed on one of its pages: then this is the active one, because the item in the sub menu does not show
            <SidebarMenuButton
              isActive={open !== label && sub.some((s) => isActive(s.href))}
              aria-expanded={open === label}
              onClick={() => setOpen(open === label ? null : label)}
              className={button}
            >
              <Icon />
              <span>{label}</span>
              <ChevronRight className={`ml-auto transition-transform ${open === label ? "rotate-90" : ""}`} />
            </SidebarMenuButton>
          ) : (
            <SidebarMenuButton asChild isActive={here(href, sub)} className={button}>
              <Link {...link(href)} aria-current={here(href, sub) ? "page" : undefined}>
                <Icon />
                <span>{label}</span>
              </Link>
            </SidebarMenuButton>
          )}
          {sub && showSub(href, sub, label) && (
            <SidebarMenuSub className="mt-1 mr-0 ml-5 pr-0">
              {sub.map(({ href, label }) => (
                <SidebarMenuSubItem key={label}>
                  <SidebarMenuSubButton asChild isActive={subActive(sub, href)} className="h-9 px-3">
                    <Link {...link(href)} aria-current={subActive(sub, href) ? "page" : undefined}>
                      <span>{label}</span>
                    </Link>
                  </SidebarMenuSubButton>
                </SidebarMenuSubItem>
              ))}
            </SidebarMenuSub>
          )}
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}

function AppSidebar({ user }) {
  const { profiles, profile, error } = useProfiles();
  return (
    <Sidebar>
      <SidebarHeader className="px-5 pt-6 pb-4">
        <Brand />
      </SidebarHeader>
      <SidebarContent>
        <nav aria-label="Main" className="space-y-4 px-3 py-2">
          <Menu items={MENU} />
          <div className="space-y-2 border-t border-sidebar-border pt-4">
            <ProfileSwitcher />
            {/* waits for the profiles: a test that is off must not show for a moment */}
            {(profiles || error) && <Menu items={PROFILE_MENU.filter((i) => shows(profile, i.href))} />}
          </div>
        </nav>
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border p-3">
        <div className="flex items-center gap-3 px-2 py-1.5">
          <Avatar className="size-9">
            <AvatarImage src={user.photoURL} alt="" referrerPolicy="no-referrer" />
            <AvatarFallback className="bg-sidebar-accent text-white">
              {(user.displayName ?? user.email ?? "?")[0].toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1 text-sm">
            <p className="truncate font-medium text-white">{user.displayName ?? "Signed in"}</p>
            <p className="truncate text-xs">{user.email}</p>
          </div>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Sign out"
            title="Sign out"
            onClick={() => signOut(auth)}
            className="hover:bg-sidebar-accent hover:text-white dark:hover:bg-sidebar-accent"
          >
            <LogOut />
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}

function SignInPage() {
  const [error, setError] = useState(null);

  async function signIn() {
    setError(null);
    try {
      checking = signInWithPopup(auth, new GoogleAuthProvider()).then(async (result) => {
        if (SIGNUPS || !getAdditionalUserInfo(result)?.isNewUser) return;
        await result.user.delete().catch(() => signOut(auth)); // the new account goes again
        throw Object.assign(new Error("New accounts are closed for now."), { code: "signups-closed" });
      });
      await checking;
    } catch (e) {
      if (CLOSED.includes(e.code)) return;
      if (e.code === "signups-closed") return setError(e.message);
      setError(
        e.code === "auth/popup-blocked"
          ? "Your browser blocked the sign-in window. Allow pop-ups for this site, then try again."
          : `Sign-in failed: ${e.message}`,
      );
    }
  }

  return (
    <main className="grid min-h-svh flex-1 lg:grid-cols-[3fr_2fr]">
      <div className="flex flex-col justify-between gap-12 bg-sidebar p-6 text-sidebar-foreground sm:p-10">
        <Brand />
        <Runner className="w-full max-w-3xl self-center text-sidebar-primary" />
        <p className="max-w-xl font-display text-4xl leading-[1.05] font-semibold text-balance text-white sm:text-5xl">
          See what your first ten metres really look like.
        </p>
      </div>
      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-sm space-y-6">
          <div className="space-y-2">
            <h1 className="font-display text-3xl font-semibold">Sign in</h1>
            <p className="text-muted-foreground">
              Film a sprint start on your phone. Get your angles, ground contact and what to fix first.
            </p>
          </div>
          <Button size="lg" className="w-full" onClick={signIn}>
            Sign in with Google
          </Button>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <p className="text-sm text-muted-foreground">Your videos stay on your device. Only the numbers are saved.</p>
        </div>
      </div>
    </main>
  );
}
