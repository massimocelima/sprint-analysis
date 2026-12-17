"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { deleteProfile, listRecordings, useLoad } from "@/lib/store";
import { card, DeleteButton, PageHeader } from "../../bits";
import { useProfiles } from "../../CurrentProfile";
import ProfileForm from "../ProfileForm";

export default function EditProfile() {
  const { id } = useParams();
  const { profiles, select, reload } = useProfiles();
  const router = useRouter();
  const [problem, setProblem] = useState(null);
  const { data: sprints } = useLoad(listRecordings, id);
  const profile = profiles.find((p) => p.id === id);

  if (!profile) {
    return (
      <div className={`${card} space-y-4`}>
        <p>This profile does not exist. Maybe you deleted it.</p>
        <Button asChild variant="outline">
          <Link href="/profiles">Back to profiles</Link>
        </Button>
      </div>
    );
  }

  async function remove() {
    try {
      await deleteProfile(profile);
      router.push("/profiles");
      reload();
    } catch (e) {
      setProblem(`Could not delete: ${e.message}`);
    }
  }

  return (
    <>
      <PageHeader
        photo={profile}
        title={profile.name}
        text="The app uses these details for distances and for training plans."
      >
        <Button asChild variant="outline">
          <Link href="/acceleration" onClick={() => select(id)}>
            See sprints
          </Link>
        </Button>
        <Button asChild>
          <Link href="/acceleration/new" onClick={() => select(id)}>
            <Plus /> New recording
          </Link>
        </Button>
        <DeleteButton
          what="profile"
          title={`Delete ${profile.name}?`}
          text="This deletes the profile, the photo, the sprint times and the planned training sessions."
          blocked={
            sprints?.length
              ? `${profile.name} has ${sprints.length === 1 ? "1 sprint" : `${sprints.length} sprints`}. Delete ${sprints.length === 1 ? "it" : "them"} first: open a sprint and click the bin.`
              : undefined
          }
          onDelete={remove}
        />
      </PageHeader>
      {problem && (
        <p role="alert" className="mb-4 text-sm text-destructive">
          {problem}
        </p>
      )}
      <ProfileForm key={id} profile={profile} />
    </>
  );
}
