import { SignedIn } from "../../AppShell";
import TurnDetails from "./TurnDetails";

export const metadata = { title: "505 test" };

export default function Page() {
  return (
    <SignedIn>
      <TurnDetails />
    </SignedIn>
  );
}
