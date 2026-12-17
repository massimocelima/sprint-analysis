import { SignedIn } from "../../AppShell";
import WicketJog from "./WicketJog";

export const metadata = { title: "Wicket jog-through" };

export default function Page() {
  return (
    <SignedIn>
      <WicketJog />
    </SignedIn>
  );
}
