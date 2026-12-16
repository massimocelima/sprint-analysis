"use client";

import { Camera } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { EQUIPMENT, LEVELS } from "@/lib/profile";
import { saveProfile } from "@/lib/store";
import { card, DropZone, ProfilePhoto } from "../bits";
import { useProfiles } from "../CurrentProfile";

const num = (v) => (v ? Number(v) : null);

const PHOTO_SIZE = 384; // pixels, for a photo that shows at most 80 px wide on a sharp screen

// Cuts the middle square out of a picture and makes it small, so uploads are quick.
async function squarePhoto(file) {
  const image = await createImageBitmap(file);
  const side = Math.min(image.width, image.height);
  const canvas = Object.assign(document.createElement("canvas"), { width: PHOTO_SIZE, height: PHOTO_SIZE });
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff"; // see-through pictures get a white background: JPEG has no transparency
  ctx.fillRect(0, 0, PHOTO_SIZE, PHOTO_SIZE);
  ctx.drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, PHOTO_SIZE, PHOTO_SIZE);
  image.close();
  return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
}

// No profile = a new one.
export default function ProfileForm({ profile: p = {} }) {
  const { select, reload } = useProfiles();
  const router = useRouter();
  const [state, setState] = useState({}); // { busy }, { saved } or { error }
  const [photo, setPhoto] = useState({}); // { file, url } = a new one, { file: null } = remove it, {} = no change
  const photoId = useId();
  const photoURL = photo.file === undefined ? p.photoURL : photo.url;

  async function onPhoto(picked) {
    try {
      const file = await squarePhoto(picked);
      setPhoto({ file, url: URL.createObjectURL(file) });
      setState({});
    } catch {
      onWrongPhoto();
    }
  }
  const onWrongPhoto = () => setState({ photoError: "Could not open this file. Pick a JPG or PNG picture." });

  async function onSubmit(e) {
    e.preventDefault();
    const el = e.currentTarget;
    const form = new FormData(el);
    setState({ busy: true });
    try {
      const id = await saveProfile(
        p.id,
        {
          name: form.get("name").trim(),
          dateOfBirth: form.get("dateOfBirth") || null,
          heightCm: num(form.get("heightCm")),
          weightKg: num(form.get("weightKg")),
          level: form.get("level"),
          sessionsPerWeek: num(form.get("sessionsPerWeek")),
          equipment: form.getAll("equipment"),
          otherEquipment: form.get("otherEquipment").trim(),
          limits: form.get("limits").trim(),
        },
        photo.file,
      );
      await reload();
      setPhoto({});
      setState({ saved: true });
      if (!p.id) {
        el.reset(); // Next.js keeps this page's state when the user leaves it
        setState({});
        select(id);
        router.push("/overview");
      }
    } catch (err) {
      setState({ error: err.message });
    }
  }

  return (
    <form onSubmit={onSubmit} onChange={() => setState({})} className="space-y-5">
      <Section title="Athlete" text="The height sets the scale for metres and centimetres in a video.">
        <DropZone
          id={photoId}
          type="image"
          onFile={onPhoto}
          onWrongType={onWrongPhoto}
          className="flex flex-wrap items-center gap-4 rounded-lg border border-dashed border-input p-4 transition-colors data-over:border-primary data-over:bg-accent"
        >
          <label htmlFor={photoId} className="cursor-pointer">
            <span className="sr-only">Pick a photo</span>
            <ProfilePhoto profile={{ ...p, photoURL }} className="size-20 text-4xl" />
          </label>
          <div className="space-y-2">
            <div className="flex flex-wrap gap-2">
              <Button
                asChild
                variant="outline"
                size="sm"
                className="cursor-pointer group-has-[input:focus-visible]/drop:ring-[3px] group-has-[input:focus-visible]/drop:ring-ring/50"
              >
                <label htmlFor={photoId}>
                  <Camera /> {photoURL ? "Change photo" : "Add photo"}
                </label>
              </Button>
              {photoURL && (
                <Button type="button" variant="ghost" size="sm" onClick={() => setPhoto({ file: null })}>
                  Remove
                </Button>
              )}
            </div>
            <p className={`text-xs ${state.photoError ? "text-destructive" : "text-muted-foreground"}`} role="status">
              {state.photoError ??
                (photo.file === undefined
                  ? "Click, or drop a picture here."
                  : "Click Save profile to keep this change.")}
            </p>
          </div>
        </DropZone>
        <Field label="Name">
          <Input name="name" required pattern=".*\S.*" title="Type a name" maxLength={60} defaultValue={p.name ?? ""} />
        </Field>
        <div className="grid gap-5 sm:grid-cols-3">
          <Field label="Date of birth">
            <Input
              type="date"
              name="dateOfBirth"
              min="1900-01-01"
              max={new Date().toISOString().slice(0, 10)}
              defaultValue={p.dateOfBirth ?? ""}
            />
          </Field>
          <Field label="Height (cm)">
            <Input
              type="number"
              name="heightCm"
              min="100"
              max="230"
              step="0.5"
              inputMode="decimal"
              defaultValue={p.heightCm ?? ""}
            />
          </Field>
          <Field label="Weight (kg)">
            <Input
              type="number"
              name="weightKg"
              min="20"
              max="250"
              step="0.1"
              inputMode="decimal"
              defaultValue={p.weightKg ?? ""}
            />
          </Field>
        </div>
      </Section>

      <Section title="Training" text="The plans fit in these days.">
        <Pills legend="Level" type="radio" name="level" options={LEVELS} chosen={[p.level]} />
        <Pills
          legend="Training days per week"
          type="radio"
          name="sessionsPerWeek"
          options={[1, 2, 3, 4, 5, 6]}
          chosen={[p.sessionsPerWeek]}
        />
        <Field label="Injuries or limits">
          <Textarea
            name="limits"
            maxLength={300}
            placeholder="For example: sore left hamstring"
            defaultValue={p.limits ?? ""}
          />
        </Field>
      </Section>

      <Section title="Equipment" text="Pick all the things the athlete can use. The plans use only these.">
        <Pills
          legend="Available equipment"
          type="checkbox"
          name="equipment"
          options={EQUIPMENT}
          chosen={p.equipment ?? []}
        />
        <Field label="Other equipment">
          <Input
            name="otherEquipment"
            maxLength={120}
            placeholder="For example: hill, parachute"
            defaultValue={p.otherEquipment ?? ""}
          />
        </Field>
      </Section>

      <div className="flex items-center justify-end gap-4">
        <p role="status" className={`text-sm ${state.error ? "text-destructive" : "text-muted-foreground"}`}>
          {state.saved && "Profile saved."}
          {state.error && `Could not save: ${state.error}`}
        </p>
        <Button type="submit" size="lg" disabled={state.busy}>
          {state.busy ? "Saving…" : "Save profile"}
        </Button>
      </div>
    </form>
  );
}

function Section({ title, text, children }) {
  return (
    <section className={`${card} grid gap-6 lg:grid-cols-[16rem_1fr] lg:gap-10`}>
      <div>
        <h2 className="font-display text-2xl leading-tight font-semibold">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{text}</p>
      </div>
      <div className="min-w-0 space-y-5">{children}</div>
    </section>
  );
}

function Field({ label, children }) {
  return (
    <label className="block space-y-1.5 text-sm">
      <span className="font-medium">{label}</span>
      {children}
    </label>
  );
}

// Native radios or checkboxes that look like buttons.
function Pills({ legend, type, name, options, chosen }) {
  return (
    <fieldset className="text-sm">
      <legend className="mb-2 font-medium">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label
            key={o}
            className="cursor-pointer rounded-full border border-input bg-card px-4 py-1.5 transition-colors select-none hover:bg-accent has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50"
          >
            <input type={type} name={name} value={o} defaultChecked={chosen.includes(o)} className="sr-only" />
            {o}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
