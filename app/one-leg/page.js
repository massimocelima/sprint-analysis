import { SignedIn } from "../AppShell";
import { WithProfile } from "../CurrentProfile";
import OneLegs from "./OneLegs";

export const metadata = { title: "One-leg jump" };

export default function Page() {
  return (
    <SignedIn>
      <WithProfile>
        <OneLegs />
      </WithProfile>
    </SignedIn>
  );
}
