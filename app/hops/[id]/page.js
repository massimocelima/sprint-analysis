import { SignedIn } from "../../AppShell";
import TestDetails from "../../TestDetails";

export const metadata = { title: "10-5 hop test" };

export default function Page() {
  return (
    <SignedIn>
      <TestDetails kind="hops" />
    </SignedIn>
  );
}
