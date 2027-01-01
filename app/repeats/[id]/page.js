import { SignedIn } from "../../AppShell";
import TestDetails from "../../TestDetails";

export const metadata = { title: "Repeat sprints test" };

export default function Page() {
  return (
    <SignedIn>
      <TestDetails kind="repeats" />
    </SignedIn>
  );
}
