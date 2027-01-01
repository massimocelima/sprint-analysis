import { SignedIn } from "../AppShell";
import Metrics from "./Metrics";

export const metadata = { title: "Metrics" };

export default function Page() {
  return (
    <SignedIn>
      <Metrics />
    </SignedIn>
  );
}
