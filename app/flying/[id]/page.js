import { SignedIn } from "../../AppShell";
import TestDetails from "../../TestDetails";

export const metadata = { title: "Flying 10 m" };

export default function Page() {
  return (
    <SignedIn>
      <TestDetails kind="flying" />
    </SignedIn>
  );
}
