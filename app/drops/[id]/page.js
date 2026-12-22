import { SignedIn } from "../../AppShell";
import TestDetails from "../../TestDetails";

export const metadata = { title: "Drop jump" };

export default function Page() {
  return (
    <SignedIn>
      <TestDetails kind="drops" />
    </SignedIn>
  );
}
