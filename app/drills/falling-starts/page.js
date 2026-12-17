import { SignedIn } from "../../AppShell";
import FallingStarts from "./FallingStarts";

export const metadata = { title: "Falling starts" };

export default function Page() {
  return (
    <SignedIn>
      <FallingStarts />
    </SignedIn>
  );
}
