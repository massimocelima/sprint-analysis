import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore/lite";
import { deleteObject, getDownloadURL, getStorage, ref, uploadBytes, uploadBytesResumable } from "firebase/storage";
import { useEffect, useState } from "react";
import { app, auth } from "./firebase";
import { toISO } from "./planning.js";
import { OLD_LEVELS } from "./profile.js";

// Firestore: users/{user id}/profiles/{id} is one athlete, users/{user id}/accelerations/{id} is one recording.
// A recording keeps pictures of its key moments in Storage, under users/{user id}/recordings/{id}/, and their links in
// moments: { [key]: link } (see lib/moments.js), with the place of the body in them in poses (see lib/correctPose.js). If the user chose to keep the video, it is there too, and video is its link.
// users/{user id}/sessions/{id} is one planned training session, users/{user id}/events/{id} is one calendar event
// (title and description, such as team training), users/{user id}/times/{id} is one
// sprint time that the coach typed in, users/{user id}/turns/{id} is one 505 test,
// users/{user id}/flying/{id} is one flying 10 m, users/{user id}/jumps/{id} is one jump test and
// users/{user id}/drops/{id} one drop jump test, users/{user id}/hops/{id} one 10-5 hop test, users/{user id}/oneLegs/{id} one one-leg jump test, users/{user id}/shots/{id} one shooting test, users/{user id}/longJumps/{id} one standing long jump test, users/{user id}/bridges/{id} one one-leg bridge test, users/{user id}/repeats/{id} one repeat sprint test (all with pictures too). The profileId says whose it is.
// firestore.rules lets each user see only their own.
const db = getFirestore(app);
const me = () => doc(db, "users", auth.currentUser.uid);
const profiles = () => collection(me(), "profiles");
const recordings = () => collection(me(), "accelerations");
const sessions = () => collection(me(), "sessions");
const events = () => collection(me(), "events");
const times = () => collection(me(), "times");
const turns = () => collection(me(), "turns");
const flying = () => collection(me(), "flying");
const jumps = () => collection(me(), "jumps");
const drops = () => collection(me(), "drops");
const hops = () => collection(me(), "hops");
const oneLegs = () => collection(me(), "oneLegs");
const shots = () => collection(me(), "shots");
const longJumps = () => collection(me(), "longJumps");
const bridges = () => collection(me(), "bridges");
const repeats = () => collection(me(), "repeats");
// A profile's photo is in Storage (see storage.rules). The profile keeps its link in photoURL.
const photoRef = (id) => ref(getStorage(app), `users/${auth.currentUser.uid}/profiles/${id}`);
const plain = (v) => JSON.parse(JSON.stringify(v)); // Firestore refuses undefined values
const read = (d) => ({ ...d.data(), id: d.id, createdAt: d.data().createdAt.toDate() });

// By name. ownName: the name for the profile that a user had before there could be more than one.
export async function listProfiles(ownName) {
  let found = await getDocs(profiles());
  if (found.empty) {
    await moveOldData(ownName);
    found = await getDocs(profiles());
  }
  return found.docs
    .map((d) => ({ ...d.data(), id: d.id }))
    .map((p) => ({ ...p, level: OLD_LEVELS[p.level] ?? p.level }))
    .sort((a, b) => a.name.localeCompare(b.name));
}
// The profile used to be the user's own document, and recordings had no profileId.
// The fixed id and the merge make it safe to run twice at the same time.
async function moveOldData(name) {
  const [old, sprints] = await Promise.all([getDoc(me()), getDocs(recordings())]);
  if (!old.exists() && sprints.empty) return;
  const batch = writeBatch(db);
  batch.set(doc(profiles(), "first"), { ...old.data(), name }, { merge: true });
  sprints.forEach((d) => batch.update(d.ref, { profileId: "first" }));
  batch.delete(me());
  await batch.commit();
}
// No id = a new profile. photo: a picture to save, null to remove the old one, undefined for no change.
// Returns the id.
export async function saveProfile(id, profile, photo) {
  const target = id ? doc(profiles(), id) : doc(profiles());
  const changes = plain(profile);
  // the photo goes first: if that fails, nothing is saved and the user can try again
  if (photo) changes.photoURL = await getDownloadURL((await uploadBytes(photoRef(target.id), photo)).ref);
  if (photo === null) {
    await deletePhoto(target.id);
    changes.photoURL = null;
  }
  await setDoc(target, changes, { merge: true });
  return target.id;
}
const deleteFile = (file) =>
  deleteObject(file).catch((e) => {
    if (e.code !== "storage/object-not-found") throw e; // already gone is fine
  });
const deletePhoto = (id) => deleteFile(photoRef(id));
// Refuses while the profile has recordings. The page checks this too, but a recording can arrive from another tab.
export async function deleteProfile({ id, photoURL }) {
  if ((await listRecordings(id)).length) throw new Error("this profile still has sprints.");
  if (photoURL) await deletePhoto(id);
  const [planned, timed, turned, flown, jumped, dropped, hopped, single, shot, long, bridged, repeated, booked] = await Promise.all([
    listSessions(id),
    listTimes(id),
    listTurns(id),
    listFlying(id),
    listJumps(id),
    listDrops(id),
    listHops(id),
    listOneLegs(id),
    listShots(id),
    listLongJumps(id),
    listBridges(id),
    listRepeats(id),
    listEvents(id),
  ]);
  await deleteFiles([...turned, ...flown, ...jumped, ...dropped, ...hopped, ...single, ...shot, ...long, ...bridged, ...repeated]);
  const batch = writeBatch(db);
  for (const s of planned) batch.delete(doc(sessions(), s.id));
  for (const t of timed) batch.delete(doc(times(), t.id));
  for (const t of turned) batch.delete(doc(turns(), t.id));
  for (const f of flown) batch.delete(doc(flying(), f.id));
  for (const j of jumped) batch.delete(doc(jumps(), j.id));
  for (const d of dropped) batch.delete(doc(drops(), d.id));
  for (const h of hopped) batch.delete(doc(hops(), h.id));
  for (const o of single) batch.delete(doc(oneLegs(), o.id));
  for (const s of shot) batch.delete(doc(shots(), s.id));
  for (const l of long) batch.delete(doc(longJumps(), l.id));
  for (const b of bridged) batch.delete(doc(bridges(), b.id));
  for (const r of repeated) batch.delete(doc(repeats(), r.id));
  for (const e of booked) batch.delete(doc(events(), e.id));
  batch.delete(doc(profiles(), id));
  await batch.commit();
}

// Newest first. No profileId = the recordings of all profiles. Show the scores of rateSprint(), not the saved ones.
// Sorted here and not in the query, because Firestore needs an extra index for a filter plus a sort.
// ponytail: loads whole recordings (about 20 KB each) for the list; keep a short copy for lists if that gets slow.
export async function listRecordings(profileId) {
  const found = await getDocs(profileId ? query(recordings(), where("profileId", "==", profileId)) : recordings());
  return found.docs.map(read).sort((a, b) => b.createdAt - a.createdAt);
}
export async function getRecording(id) {
  const d = await getDoc(doc(recordings(), id));
  return d.exists() ? read(d) : null;
}
export const [, addRecording, deleteRecording] = withFiles(recordings, "recordings");

// Uploads a file to Storage and returns its link. onProgress (optional): (0 to 1) as it goes.
async function uploadFile(path, file, onProgress) {
  // resumable: a big video from a phone may need several tries of the connection
  const task = uploadBytesResumable(ref(getStorage(app), path), file, {
    contentType: file.type || "video/mp4", // some systems do not know a video's type
  });
  if (onProgress) task.on("state_changed", (s) => onProgress(s.bytesTransferred / s.totalBytes));
  return getDownloadURL((await task).ref);
}
// Deletes the pictures and the video of tests.
const deleteFiles = (tests) =>
  Promise.all(
    tests
      .flatMap(({ moments = {}, video }) => [...Object.values(moments), ...(video ? [video] : [])])
      .map((link) => deleteFile(ref(getStorage(app), link))),
  );

// The planned sessions of a profile, oldest first. On one day, the field comes before the gym.
export async function listSessions(profileId) {
  const found = await getDocs(query(sessions(), where("profileId", "==", profileId)));
  return found.docs
    .map((d) => ({ ...d.data(), id: d.id }))
    .sort((a, b) => a.date.localeCompare(b.date) || (a.place ?? "").localeCompare(b.place ?? ""));
}
// No id = a new session.
export const saveSession = (id, changes) =>
  setDoc(id ? doc(sessions(), id) : doc(sessions()), plain(changes), { merge: true });
export const deleteSession = (id) => deleteDoc(doc(sessions(), id));
// Adds the sessions of a recording's plan, deletes the old ones, and marks the plan as planned, all in one step.
export async function putPlanOnCalendar(added, removedIds) {
  const batch = writeBatch(db);
  for (const s of added) batch.set(doc(sessions()), plain(s));
  for (const id of removedIds) batch.delete(doc(sessions(), id));
  await batch.commit();
}

// The calendar events of a profile, oldest first: { date, title, description, series }.
export async function listEvents(profileId) {
  const found = await getDocs(query(events(), where("profileId", "==", profileId)));
  return found.docs.map((d) => ({ ...d.data(), id: d.id })).sort((a, b) => a.date.localeCompare(b.date));
}
// No id = a new event.
export const saveEvent = (id, changes) =>
  setDoc(id ? doc(events(), id) : doc(events()), plain(changes), { merge: true });
export const deleteEvent = (id) => deleteDoc(doc(events(), id));
// An event on many days at once: an event that repeats each week. They share a series id.
export async function addEvents(list) {
  const batch = writeBatch(db);
  for (const e of list) batch.set(doc(events()), plain(e));
  await batch.commit();
}
// Deletes the events of a weekly series from a day on.
export async function deleteSeries(series, from) {
  const found = await getDocs(query(events(), where("series", "==", series)));
  const batch = writeBatch(db);
  for (const d of found.docs) if (d.data().date >= from) batch.delete(d.ref);
  await batch.commit();
}

// The sprint times of a profile, newest first: { date, metres, seconds, how, level }.
export async function listTimes(profileId) {
  const found = await getDocs(query(times(), where("profileId", "==", profileId)));
  return found.docs.map(read).sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);
}
export const addTime = (time) => addDoc(times(), { ...time, createdAt: serverTimestamp() });
export const deleteTime = (id) => deleteDoc(doc(times(), id));
// The times of a 30 m video (see lib/splits.js), each one saved as a sprint time of today, timed with video.
export const addSplits = ({ profileId, level, result }) =>
  Promise.all(
    result.splits.map(({ metres, seconds }) =>
      addTime({ profileId, level, date: toISO(new Date()), metres, seconds, how: "Video" }),
    ),
  );

// The 505 tests of a profile (no profileId: of all profiles), newest first. The same for flying and jumps.
// The 505 tests: { side ("left" or "right": the foot it turns on), slowMo, result }. All
// tests also keep the heightCm and the level of the profile on that day (see asOf in targets.js).
export async function listTurns(profileId) {
  const found = await getDocs(profileId ? query(turns(), where("profileId", "==", profileId)) : turns());
  return found.docs.map(read).sort((a, b) => b.createdAt - a.createdAt);
}
export const [getTurn, addTurn, deleteTurn] = withFiles(turns, "turns");

// Get, add and delete for the tests of a collection that can keep files.
// add(test, { jpegs, video, onProgress }): jpegs (optional) is { [key]: JPEG } of the key moments, and video (optional)
// the video file. Both go in Storage, under users/{user id}/{folder}/{id}/. onProgress(0 to 1) follows the video.
// The files go first: if that fails, nothing is saved. Returns the id.
// delete({ id, moments, video }) also deletes the files.
function withFiles(col, folder) {
  return [
    async (id) => {
      const d = await getDoc(doc(col(), id));
      return d.exists() ? read(d) : null;
    },
    async (test, { jpegs = {}, video, onProgress } = {}) => {
      const target = doc(col());
      const path = `users/${auth.currentUser.uid}/${folder}/${target.id}`;
      const [links, link] = await Promise.all([
        Promise.all(
          Object.entries(jpegs).map(async ([key, jpeg]) => [key, await uploadFile(`${path}/${key}.jpg`, jpeg)]),
        ),
        video && uploadFile(`${path}/video`, video, onProgress),
      ]);
      await setDoc(target, {
        ...plain(test),
        moments: Object.fromEntries(links),
        video: link || null,
        createdAt: serverTimestamp(),
      });
      return target.id;
    },
    async (test) => {
      await deleteFiles([test]);
      await deleteDoc(doc(col(), test.id));
    },
  ];
}

// The flying 10 m runs of a profile, newest first: { slowMo, result }.
export async function listFlying(profileId) {
  const found = await getDocs(profileId ? query(flying(), where("profileId", "==", profileId)) : flying());
  return found.docs.map(read).sort((a, b) => b.createdAt - a.createdAt);
}
export const [getFlying, addFlying, deleteFlying] = withFiles(flying, "flying");

// The jump tests of a profile, newest first: { slowMo, result }.
export async function listJumps(profileId) {
  const found = await getDocs(profileId ? query(jumps(), where("profileId", "==", profileId)) : jumps());
  return found.docs.map(read).sort((a, b) => b.createdAt - a.createdAt);
}
export const [getJump, addJump, deleteJump] = withFiles(jumps, "jumps");

// The drop jump tests of a profile, newest first: { slowMo, boxCm (the height of the box), result }.
export async function listDrops(profileId) {
  const found = await getDocs(profileId ? query(drops(), where("profileId", "==", profileId)) : drops());
  return found.docs.map(read).sort((a, b) => b.createdAt - a.createdAt);
}
export const [getDrop, addDrop, deleteDrop] = withFiles(drops, "drops");

// The 10-5 hop tests of a profile, newest first: { slowMo, result }.
export async function listHops(profileId) {
  const found = await getDocs(profileId ? query(hops(), where("profileId", "==", profileId)) : hops());
  return found.docs.map(read).sort((a, b) => b.createdAt - a.createdAt);
}
export const [getHop, addHop, deleteHop] = withFiles(hops, "hops");

// The one-leg jump tests of a profile, newest first: { slowMo, result }.
export async function listOneLegs(profileId) {
  const found = await getDocs(profileId ? query(oneLegs(), where("profileId", "==", profileId)) : oneLegs());
  return found.docs.map(read).sort((a, b) => b.createdAt - a.createdAt);
}
export const [getOneLeg, addOneLeg, deleteOneLeg] = withFiles(oneLegs, "oneLegs");

// The shooting tests of a profile, newest first: { side ("left" or "right": the kicking foot), slowMo, result }.
export async function listShots(profileId) {
  const found = await getDocs(profileId ? query(shots(), where("profileId", "==", profileId)) : shots());
  return found.docs.map(read).sort((a, b) => b.createdAt - a.createdAt);
}
export const [getShot, addShot, deleteShot] = withFiles(shots, "shots");

// The standing long jump tests of a profile, newest first: { slowMo, result }.
export async function listLongJumps(profileId) {
  const found = await getDocs(profileId ? query(longJumps(), where("profileId", "==", profileId)) : longJumps());
  return found.docs.map(read).sort((a, b) => b.createdAt - a.createdAt);
}
export const [getLongJump, addLongJump, deleteLongJump] = withFiles(longJumps, "longJumps");

// The one-leg bridge tests of a profile, newest first: { side ("left" or "right": the leg that works), slowMo, result }.
export async function listBridges(profileId) {
  const found = await getDocs(profileId ? query(bridges(), where("profileId", "==", profileId)) : bridges());
  return found.docs.map(read).sort((a, b) => b.createdAt - a.createdAt);
}
export const [getBridge, addBridge, deleteBridge] = withFiles(bridges, "bridges");

// The repeat sprint tests of a profile, newest first: { slowMo, result }.
export async function listRepeats(profileId) {
  const found = await getDocs(profileId ? query(repeats(), where("profileId", "==", profileId)) : repeats());
  return found.docs.map(read).sort((a, b) => b.createdAt - a.createdAt);
}
export const [getRepeat, addRepeat, deleteRepeat] = withFiles(repeats, "repeats");

// The test before one of the same profile, or undefined. list: such as listJumps. test: { profileId, side (505 only: the
// test before with the same foot), boxCm (drop jump only: from the same box), createdAt (none = not saved yet: the newest test) }.
export function usePrevious(list, { profileId, side, boxCm, createdAt }) {
  const { data } = useLoad(list, profileId);
  return data?.find((t) => t.side === side && t.boxCm === boxCm && (!createdAt || t.createdAt < createdAt));
}

// Runs load(arg) each time the page shows. { data } when ready, { error } when it fails, neither while it loads.
// reload() gets the data again and shows the old data until then.
export function useLoad(load, arg) {
  const [state, setState] = useState({});
  const [version, setVersion] = useState(0);
  useEffect(() => {
    let live = true;
    load(arg).then(
      (data) => live && setState({ arg, data }),
      (e) => live && setState({ arg, error: e.message }),
    );
    return () => {
      live = false;
    };
  }, [load, arg, version]);
  const reload = () => setVersion((v) => v + 1);
  // never show one profile's data under another's name
  return { data: undefined, error: undefined, ...(state.arg === arg && state), reload };
}
