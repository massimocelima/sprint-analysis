import { SignedIn } from "../../AppShell";
import AMarch from "./AMarch";

export const metadata = { title: "A-march" };

export default function Page() {
  return (
    <SignedIn>
      <AMarch />
    </SignedIn>
  );
}
