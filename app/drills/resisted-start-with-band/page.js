import { SignedIn } from "../../AppShell";
import ResistedStart from "./ResistedStart";

export const metadata = { title: "Resisted start with band" };

export default function Page() {
  return (
    <SignedIn>
      <ResistedStart />
    </SignedIn>
  );
}
