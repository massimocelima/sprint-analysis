import { SignedIn } from "../../AppShell";
import WicketAcceleration from "./WicketAcceleration";

export const metadata = { title: "Wicket acceleration runs" };

export default function Page() {
  return (
    <SignedIn>
      <WicketAcceleration />
    </SignedIn>
  );
}
