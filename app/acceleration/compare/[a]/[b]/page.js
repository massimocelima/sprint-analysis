import { SignedIn } from "../../../../AppShell";
import Compare from "./Compare";

export const metadata = { title: "Compare two sprints" };

export default function Page() {
  return (
    <SignedIn>
      <Compare />
    </SignedIn>
  );
}
