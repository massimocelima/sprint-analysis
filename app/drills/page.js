import { SignedIn } from "../AppShell";
import Drills from "./Drills";

export const metadata = { title: "Sprint drills" };

export default function Page() {
  return (
    <SignedIn>
      <Drills />
    </SignedIn>
  );
}
