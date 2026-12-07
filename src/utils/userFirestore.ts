import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  setDoc,
} from 'firebase/firestore';
import { db } from '../firebase';
import { FriendProfile, MediaItem } from '../types';

export async function loadUserDoc(uid: string): Promise<Record<string, unknown> | null> {
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    return snap.exists() ? (snap.data() as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

export async function saveUserDoc(
  uid: string,
  payload: Record<string, unknown>
): Promise<boolean> {
  try {
    await setDoc(doc(db, 'users', uid), payload, { merge: true });
    return true;
  } catch {
    return false;
  }
}

function toFriendProfile(id: string, data: Record<string, unknown>): FriendProfile {
  return {
    uid: id,
    username: typeof data.username === 'string' ? data.username : undefined,
    displayName: String(data.displayName || 'Popcorn Member'),
    email: String(data.email || ''),
    photoURL: (data.photoURL as string | null) || null,
    score: Number(data.score || 0),
    streakWeeks: Number(data.streakWeeks || 0),
    linkedServices: Array.isArray(data.linkedServices) ? data.linkedServices : [],
    favoriteGenres: Array.isArray(data.favoriteGenres) ? data.favoriteGenres : [],
    watchlistIds: Array.isArray(data.watchlistIds) ? data.watchlistIds : [],
    watchedMap: (data.watchedMap as FriendProfile['watchedMap']) || {},
    dynamicCatalog: (data.dynamicCatalog as Record<string, MediaItem>) || {},
  };
}

export async function fetchFriendsProfiles(
  friendUids: string[]
): Promise<FriendProfile[]> {
  if (friendUids.length === 0) return [];
  const profiles = await Promise.all(
    friendUids.map(async (fid) => {
      const data = await loadUserDoc(fid);
      return data ? toFriendProfile(fid, data) : null;
    })
  );
  return profiles.filter((p): p is FriendProfile => Boolean(p));
}

export async function isUsernameAvailable(
  username: string,
  currentUid: string
): Promise<boolean> {
  const clean = username.trim().toLowerCase().replace(/^@/, '');
  if (clean.length < 3) return false;
  try {
    const snap = await getDocs(query(collection(db, 'users'), limit(100)));
    let taken = false;
    snap.forEach((docSnap) => {
      if (docSnap.id === currentUid) return;
      const data = docSnap.data() as Record<string, unknown>;
      const existing = String(data.username || '').toLowerCase();
      if (existing && existing === clean) {
        taken = true;
      }
    });
    return !taken;
  } catch {
    return true;
  }
}

export async function searchPopcornUsers(
  searchText: string,
  currentUid: string
): Promise<FriendProfile[]> {
  const q = searchText.trim().toLowerCase().replace(/^@/, '');
  if (!q) return [];
  try {
    const snap = await getDocs(query(collection(db, 'users'), limit(50)));
    const matches: FriendProfile[] = [];
    snap.forEach((docSnap) => {
      if (docSnap.id === currentUid) return;
      const data = docSnap.data() as Record<string, unknown>;
      const uname = String(data.username || '').toLowerCase();
      const name = String(data.displayName || '').toLowerCase();
      const email = String(data.email || '').toLowerCase();
      const uid = docSnap.id.toLowerCase();
      if (
        uname.includes(q) ||
        name.includes(q) ||
        email.includes(q) ||
        uid === q
      ) {
        matches.push(toFriendProfile(docSnap.id, data));
      }
    });
    return matches.slice(0, 12);
  } catch {
    return [];
  }
}
