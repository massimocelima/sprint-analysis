"use client";

import { Camera } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { DROP_TARGETS, dropTargets } from "@/lib/drop";
import { FLYING_TARGETS, flyingTargets } from "@/lib/flying";
import { HOP_TARGETS, hopTargets } from "@/lib/hop";
import { BRIDGE_TARGETS, bridgeTargets } from "@/lib/bridge";
import { LONG_JUMP_TARGETS, longJumpTargets } from "@/lib/longJump";
import { ONE_LEG_TARGETS, oneLegTargets } from "@/lib/oneLeg";
import { JUMP_TARGETS, jumpTargets } from "@/lib/jump";
import { REPEAT_TARGETS, repeatTargets } from "@/lib/repeat";
import { SHOT_TARGETS, shotTargets } from "@/lib/shot";
import { SPRINT_TARGETS, sprintTargets } from "@/lib/sprintTargets";
import { TIME_TARGETS, timeTargets } from "@/lib/times";
import { TURN_TARGETS, turnTargets } from "@/lib/turn";
import { EQUIPMENT, LEVELS, SEXES, shows, SORE_PLACES, TEST_PAGES } from "@/lib/profile";
import { WEEKDAYS } from "@/lib/planning";
import { saveProfile } from "@/lib/store";
import { card, DropZone, Field, Pills, ProfilePhoto } from "../bits";
import { useProfiles } from "../CurrentProfile";

const num = (v) => (v ? Number(v) : null);
const readHidden = (form) => TEST_PAGES.map(([href]) => href).filter((href) => !form.getAll("tests").includes(href));

// The tabs of the form. Both stay in the page, so a save has the fields of both.
const TABS = { profile: "Profile", targets: "Tests and targets" };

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
  const [tab, setTab] = useState("profile");
  const [typed, setTyped] = useState({}); // the values in the form that set the rough targets, and the tests that are off, before a save
  const off = (href) => !shows({ ...p, ...typed }, href);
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
    const trainingDays = form.getAll("trainingDays");
    setState({ busy: true });
    try {
      const id = await saveProfile(
        p.id,
        {
          name: form.get("name").trim(),
          dateOfBirth: form.get("dateOfBirth") || null,
          sex: form.get("sex") || null,
          heightCm: num(form.get("heightCm")),
          weightKg: num(form.get("weightKg")),
          level: form.get("level"),
          trainingDays,
          sessionsPerWeek: Math.min(6, trainingDays.length) || p.sessionsPerWeek || null, // a plan has at most 6
          equipment: form.getAll("equipment"),
          otherEquipment: form.get("otherEquipment").trim(),
          sore: form.getAll("sore"),
          limits: form.get("limits").trim(),
          hiddenTests: readHidden(form),
          // every key, so a cleared box clears the saved value (the save merges)
          sprintTargets: readTargets(form, "sprint", SPRINT_TARGETS),
          jumpTargets: readTargets(form, "jump", JUMP_TARGETS),
          longJumpTargets: readTargets(form, "longJump", LONG_JUMP_TARGETS),
          oneLegTargets: readTargets(form, "oneLeg", ONE_LEG_TARGETS),
          bridgeTargets: readTargets(form, "bridge", BRIDGE_TARGETS),
          dropTargets: readTargets(form, "drop", DROP_TARGETS),
          hopTargets: readTargets(form, "hop", HOP_TARGETS),
          flyingTargets: readTargets(form, "flying", FLYING_TARGETS),
          repeatTargets: readTargets(form, "repeat", REPEAT_TARGETS),
          turnTargets: readTargets(form, "turn", TURN_TARGETS),
          shotTargets: readTargets(form, "shot", SHOT_TARGETS),
          timeTargets: readTargets(form, "time", TIME_TARGETS),
        },
        photo.file,
      );
      await reload();
      setPhoto({});
      setState({ saved: true });
      if (!p.id) {
        el.reset(); // Next.js keeps this page's state when the user leaves it
        setState({});
        setTyped({});
        setTab("profile");
        select(id);
        router.push("/overview");
      }
    } catch (err) {
      setState({ error: err.message });
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      onChange={(e) => {
        setState({});
        const form = new FormData(e.currentTarget);
        setTyped({
          dateOfBirth: form.get("dateOfBirth") || null,
          sex: form.get("sex"),
          heightCm: num(form.get("heightCm")),
          level: form.get("level"),
          hiddenTests: readHidden(form),
        });
      }}
      // a wrong field in the closed tab: open its tab, or the browser cannot show what is wrong
      onInvalidCapture={(e) => {
        const wrong = e.currentTarget.querySelector(":invalid:not(fieldset)");
        flushSync(() => setTab(wrong.closest("[data-tab]").dataset.tab));
      }}
    >
      <Tabs value={tab} onValueChange={setTab} className="gap-5">
        <div className="border-b">
          <TabsList variant="line" className="h-11 gap-2 p-0">
            {Object.entries(TABS).map(([key, label]) => (
              <TabsTrigger
                key={key}
                value={key}
                type="button"
                className="px-3 after:bg-primary group-data-[orientation=horizontal]/tabs:after:bottom-0"
              >
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        <TabsContent value="profile" data-tab="profile" forceMount className="space-y-5 data-[state=inactive]:hidden">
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
                <p
                  className={`text-xs ${state.photoError ? "text-destructive" : "text-muted-foreground"}`}
                  role="status"
                >
                  {state.photoError ??
                    (photo.file === undefined
                      ? "Click, or drop a picture here."
                      : "Click Save profile to keep this change.")}
                </p>
              </div>
            </DropZone>
            <Field label="Name">
              <Input
                name="name"
                required
                pattern=".*\S.*"
                title="Type a name"
                maxLength={60}
                defaultValue={p.name ?? ""}
              />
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
            <Pills legend="Sex (for the rough targets)" type="radio" name="sex" options={SEXES} chosen={[p.sex]} />
          </Section>

          <Section
            title="Training"
            text="The plans fit in these days. A new level counts for new tests: each test keeps the level of its day."
          >
            <Pills legend="Level" type="radio" name="level" options={LEVELS} chosen={[p.level]} />
            <Pills
              legend="Training days"
              type="checkbox"
              name="trainingDays"
              options={WEEKDAYS}
              chosen={p.trainingDays ?? []}
            />
            <div className="space-y-2">
              <Pills
                legend="Sore or injured now"
                type="checkbox"
                name="sore"
                options={SORE_PLACES}
                chosen={p.sore ?? []}
              />
              <p className="text-sm text-muted-foreground">
                The coaching and the plans leave out the drills that load these places. Untick a place when it is good again.
                This does not take the place of a physio.
              </p>
            </div>
            <Field label="Other injuries or limits">
              <Textarea
                name="limits"
                maxLength={300}
                placeholder="For example: no jumps until 1 March"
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
        </TabsContent>
        <TabsContent value="targets" data-tab="targets" forceMount className="space-y-5 data-[state=inactive]:hidden">
          <Section
            title="Tests"
            text="Switch a test off to hide it for this athlete. The results stay saved. Switch it on to see them again."
          >
            <fieldset className="grid gap-x-10 text-sm sm:grid-cols-2">
              <legend className="sr-only">Tests that show</legend>
              {TEST_PAGES.map(([href, name]) => (
                <label
                  key={href}
                  className="flex cursor-pointer items-center justify-between gap-4 border-b py-3 font-medium"
                >
                  {name}
                  <input
                    type="checkbox"
                    role="switch"
                    name="tests"
                    value={href}
                    defaultChecked={shows(p, href)}
                    className="relative h-6 w-11 shrink-0 cursor-pointer appearance-none rounded-full bg-muted-foreground/40 transition-colors outline-none before:absolute before:top-0.5 before:left-0.5 before:size-5 before:rounded-full before:bg-white before:shadow-sm before:transition-transform checked:bg-primary checked:before:translate-x-5 focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  />
                </label>
              ))}
            </fieldset>
          </Section>

          <TargetFields
            title="Sprint acceleration targets"
            text="The contact time and the step frequency come from the level. The step length comes from the level and the height. The foot placement and the oscillation come from the height. The body angles are rough and the same for all. Type a number to use your own: it also changes the scores of old recordings. Leave a box empty for the rough target."
            hidden={off("/acceleration")}
            prefix="sprint"
            info={SPRINT_TARGETS}
            rough={sprintTargets({ ...p, ...typed, sprintTargets: {} })}
            own={p.sprintTargets}
          />
          <TargetFields
            title="Jump targets"
            text="The app sets rough targets from the age, the sex, the level and the height (the dip depth needs a height). Type a number to use your own. Leave a box empty for the rough target."
            hidden={off("/jumps")}
            prefix="jump"
            info={JUMP_TARGETS}
            rough={jumpTargets({ ...p, ...typed, jumpTargets: {} })}
            own={p.jumpTargets}
          />
          <TargetFields
            title="Standing long jump targets"
            text="The distance comes from the age, the sex and the level. The heels ahead of the hips come from the height. The other targets are rough and the same for all. Type a number to use your own."
            hidden={off("/long-jump")}
            prefix="longJump"
            info={LONG_JUMP_TARGETS}
            rough={longJumpTargets({ ...p, ...typed, longJumpTargets: {} })}
            own={p.longJumpTargets}
          />
          <TargetFields
            title="One-leg jump targets"
            text="The jump height comes from the age, the sex and the level. The other targets are rough and the same for all. Type a number to use your own."
            hidden={off("/one-leg")}
            prefix="oneLeg"
            info={ONE_LEG_TARGETS}
            rough={oneLegTargets({ ...p, ...typed, oneLegTargets: {} })}
            own={p.oneLegTargets}
          />
          <TargetFields
            title="One-leg bridge targets"
            text="The number of lifts comes from the age and the level. The other targets are rough and the same for all. Type a number to use your own."
            hidden={off("/bridge")}
            prefix="bridge"
            info={BRIDGE_TARGETS}
            rough={bridgeTargets({ ...p, ...typed, bridgeTargets: {} })}
            own={p.bridgeTargets}
          />
          <TargetFields
            title="Drop jump targets"
            text="RSI is the jump height in m divided by the time on the floor in s. Its target and the jump height come from the age, the sex and the level. The other targets are rough. Type a number to use your own."
            hidden={off("/drops")}
            prefix="drop"
            info={DROP_TARGETS}
            rough={dropTargets({ ...p, ...typed, dropTargets: {} })}
            own={p.dropTargets}
          />
          <TargetFields
            title="10-5 hop targets"
            text="The RSI target is for the average of the best 5 hops. It comes from the age, the sex and the level, and so does the jump height. The other targets are rough. Type a number to use your own."
            hidden={off("/hops")}
            prefix="hop"
            info={HOP_TARGETS}
            rough={hopTargets({ ...p, ...typed, hopTargets: {} })}
            own={p.hopTargets}
          />
          <TargetFields
            title="Top speed targets"
            text="The flying 10 m time comes from the age, the sex and the level. The step targets come from the level, and the step length also needs a height. The foot placement and the bounce come from the height. The other targets are rough. Type a number to use your own."
            hidden={off("/flying")}
            prefix="flying"
            info={FLYING_TARGETS}
            rough={flyingTargets({ ...p, ...typed, flyingTargets: {} })}
            own={p.flyingTargets}
          />
          <TargetFields
            title="Repeat sprint targets"
            text="The average comes from the 30 m target of the sprint times. The speed drop is rough and the same for all. Type a number to use your own."
            hidden={off("/repeats")}
            prefix="repeat"
            info={REPEAT_TARGETS}
            rough={repeatTargets({ ...p, ...typed, repeatTargets: {} })}
            own={p.repeatTargets}
          />
          <TargetFields
            title="505 targets"
            text="The 505 time comes from the age, the sex and the level. The braking step comes from the height. The other targets are rough and the same for all. Type a number to use your own."
            hidden={off("/turns")}
            prefix="turn"
            info={TURN_TARGETS}
            rough={turnTargets({ ...p, ...typed, turnTargets: {} })}
            own={p.turnTargets}
          />
          <TargetFields
            title="Shooting targets"
            text="The ball speed comes from the age, the sex and the level, and is the same for both feet. The other targets are rough. Type a number to use your own."
            hidden={off("/shots")}
            prefix="shot"
            info={SHOT_TARGETS}
            rough={shotTargets({ ...p, ...typed, shotTargets: {} })}
            own={p.shotTargets}
          />
          <TargetFields
            title="Sprint times targets"
            text="The times come from the age, the sex and the level. They are for timing gates or video, from a standing start. A stopwatch often shows a faster time. Type a number to use your own."
            hidden={off("/times")}
            prefix="time"
            info={TIME_TARGETS}
            rough={timeTargets({ ...p, ...typed, timeTargets: {} })}
            own={p.timeTargets}
          />
        </TabsContent>
      </Tabs>

      <div className="mt-5 flex items-center justify-end gap-4">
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

function Section({ title, text, hidden, children }) {
  return (
    <section hidden={hidden} className={`${card} grid gap-6 lg:grid-cols-[16rem_1fr] lg:gap-10`}>
      <div>
        <h2 className="font-display text-2xl leading-tight font-semibold">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{text}</p>
      </div>
      <div className="min-w-0 space-y-5">{children}</div>
    </section>
  );
}

// The { key: { lo, hi } } that TargetFields boxes hold, null where empty.
const readTargets = (form, prefix, info) =>
  Object.fromEntries(
    Object.keys(info).map((key) => [
      key,
      { lo: num(form.get(`${prefix}-${key}-lo`)), hi: num(form.get(`${prefix}-${key}-hi`)) },
    ]),
  );

// The athlete's own targets of a test. An empty box uses the rough target, which shows in it in grey.
// info: { key: { label, unit } }. rough, own: { key: { lo, hi } }. hidden: the test is off. The boxes stay in the form, so
// a save keeps the targets.
function TargetFields({ title, text, hidden, prefix, info, rough, own }) {
  const box = (key, end) => (
    <Input
      type="number"
      name={`${prefix}-${key}-${end}`}
      step="any"
      inputMode="decimal"
      aria-label={`${info[key].label}, ${end === "lo" ? "from" : "to"}`}
      placeholder={rough[key]?.[end] ?? ""}
      defaultValue={own?.[key]?.[end] ?? ""}
      className="w-24"
    />
  );
  return (
    <Section title={title} text={text} hidden={hidden}>
      <div className="space-y-3">
        {Object.entries(info).map(([key, { label, unit }]) => (
          <div key={key} className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
            <span className="w-40 font-medium">
              {label}
              {unit && <span className="font-normal text-muted-foreground"> ({unit})</span>}
            </span>
            {box(key, "lo")}
            <span className="text-muted-foreground">to</span>
            {box(key, "hi")}
          </div>
        ))}
      </div>
    </Section>
  );
}
