import { SignedIn } from "../../AppShell";
import FlyingSprints from "./FlyingSprints";

export const metadata = { title: "Flying sprints" };

export default function Page() {
  return (
    <SignedIn>
      <FlyingSprints />
    </SignedIn>
  );
}
