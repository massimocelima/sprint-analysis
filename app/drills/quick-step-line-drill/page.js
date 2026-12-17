import { SignedIn } from "../../AppShell";
import QuickSteps from "./QuickSteps";

export const metadata = { title: "Quick-step line drill" };

export default function Page() {
  return (
    <SignedIn>
      <QuickSteps />
    </SignedIn>
  );
}
