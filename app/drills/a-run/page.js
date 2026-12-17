import { SignedIn } from "../../AppShell";
import ARun from "./ARun";

export const metadata = { title: "A-run" };

export default function Page() {
  return (
    <SignedIn>
      <ARun />
    </SignedIn>
  );
}
