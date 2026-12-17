import { SignedIn } from "../../AppShell";
import HillSprints from "./HillSprints";

export const metadata = { title: "Hill sprints" };

export default function Page() {
  return (
    <SignedIn>
      <HillSprints />
    </SignedIn>
  );
}
