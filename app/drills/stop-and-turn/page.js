import { SignedIn } from "../../AppShell";
import StopAndTurn from "./StopAndTurn";

export const metadata = { title: "Stop and turn" };

export default function Page() {
  return (
    <SignedIn>
      <StopAndTurn />
    </SignedIn>
  );
}
