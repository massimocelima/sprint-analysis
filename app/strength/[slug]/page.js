import { SignedIn } from "../../AppShell";
import Exercise from "./Exercise";

export const metadata = { title: "Strength drills" };

export default function Page() {
  return (
    <SignedIn>
      <Exercise />
    </SignedIn>
  );
}
