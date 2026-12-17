import { SignedIn } from "../../AppShell";
import MiniHurdleWalk from "./MiniHurdleWalk";

export const metadata = { title: "Mini-hurdle walk-through" };

export default function Page() {
  return (
    <SignedIn>
      <MiniHurdleWalk />
    </SignedIn>
  );
}
