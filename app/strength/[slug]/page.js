import { SignedIn } from "../../AppShell";
import Exercise from "./Exercise";

export const metadata = { title: "Drill" };

export default function Page() {
  return (
    <SignedIn>
      <Exercise />
    </SignedIn>
  );
}
