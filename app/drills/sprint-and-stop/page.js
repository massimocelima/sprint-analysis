import { SignedIn } from "../../AppShell";
import SprintAndStop from "./SprintAndStop";

export const metadata = { title: "Sprint and stop" };

export default function Page() {
  return (
    <SignedIn>
      <SprintAndStop />
    </SignedIn>
  );
}
