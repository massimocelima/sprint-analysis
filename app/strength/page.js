import { SignedIn } from "../AppShell";
import Strength from "./Strength";

export const metadata = { title: "Strength drills" };

export default function Page() {
  return (
    <SignedIn>
      <Strength />
    </SignedIn>
  );
}
