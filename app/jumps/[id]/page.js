import { SignedIn } from "../../AppShell";
import TestDetails from "../../TestDetails";

export const metadata = { title: "Jump test" };

export default function Page() {
  return (
    <SignedIn>
      <TestDetails kind="jumps" />
    </SignedIn>
  );
}
