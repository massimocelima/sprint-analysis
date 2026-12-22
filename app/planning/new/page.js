import { SignedIn } from "../../AppShell";
import { WithProfile } from "../../CurrentProfile";
import NewPlan from "./NewPlan";

export const metadata = { title: "New training plan" };

export default function Page() {
  return (
    <SignedIn>
      <WithProfile>
        <NewPlan />
      </WithProfile>
    </SignedIn>
  );
}
