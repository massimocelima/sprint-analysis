import { SignedIn } from "../../AppShell";
import WicketRuns from "./WicketRuns";

export const metadata = { title: "Wicket runs" };

export default function Page() {
  return (
    <SignedIn>
      <WicketRuns />
    </SignedIn>
  );
}
