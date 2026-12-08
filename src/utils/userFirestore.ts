import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from '../firebase';
import { FriendProfile, FriendRequest, MediaItem } from '../types';

function withTimeout<T>(promise: Promise<T>, ms = 2500): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Firestore timeout')), ms);
    promise
      .then((val) => {
        clearTimeout(timer);
        resolve(val);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

export async function loadUserDoc(uid: string): Promise<Record<string, unknown> | null> {
  try {
    const snap = await withTimeout(getDoc(doc(db, 'users', uid)), 3000);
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
    await withTimeout(setDoc(doc(db, 'users', uid), payload, { merge: true }), 3000);
    const uname = typeof payload.username === 'string' ? payload.username.trim().toLowerCase() : '';
    if (uname.length >= 3) {
      await withTimeout(
        setDoc(doc(db, 'usernames', uname), { uid, username: uname }, { merge: true }),
        2500
      ).catch(() => {});
    }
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

export async function isUsernameAvailable(
  username: string,
  currentUid: string
): Promise<boolean> {
  const clean = username.trim().toLowerCase().replace(/^@/, '');
  if (clean.length < 3) return false;
  try {
    // 1. Fast O(1) check in usernames/{clean}
    const unameSnap = await withTimeout(getDoc(doc(db, 'usernames', clean)), 2200);
    if (unameSnap.exists()) {
      const ownerUid = (unameSnap.data() as { uid?: string }).uid;
      if (ownerUid && ownerUid !== currentUid) return false;
      if (ownerUid === currentUid) return true;
    }

    // 2. Fallback check in users where username == clean
    const q = query(
      collection(db, 'users'),
      where('username', '==', clean),
      limit(2)
    );
    const snap = await withTimeout(getDocs(q), 2200);
    let taken = false;
    snap.forEach((docSnap) => {
      if (docSnap.id !== currentUid) taken = true;
    });
    return !taken;
  } catch {
    // Never block onboarding if Firestore is slow or offline
    return true;
  }
}

export async function claimUsername(username: string, uid: string): Promise<void> {
  const clean = username.trim().toLowerCase().replace(/^@/, '');
  if (clean.length < 3) return;
  try {
    await withTimeout(
      setDoc(doc(db, 'usernames', clean), { uid, username: clean }, { merge: true }),
      2500
    );
  } catch {
    // ignore
  }
}

export async function fetchFriendsProfiles(
  friendUids: string[]
): Promise<FriendProfile[]> {
  if (friendUids.length === 0) return [];
  const unique = Array.from(new Set(friendUids));
  const profiles = await Promise.all(
    unique.map(async (fid) => {
      const data = await loadUserDoc(fid);
      return data ? toFriendProfile(fid, data) : null;
    })
  );
  return profiles.filter((p): p is FriendProfile => Boolean(p));
}

export async function searchPopcornUsers(
  searchText: string,
  currentUid: string
): Promise<FriendProfile[]> {
  const q = searchText.trim().toLowerCase().replace(/^@/, '');
  if (!q) return [];
  const resultsMap = new Map<string, FriendProfile>();

  try {
    // 1. Direct O(1) lookup by exact username
    const unameSnap = await withTimeout(getDoc(doc(db, 'usernames', q)), 2500);
    if (unameSnap.exists()) {
      const ownerUid = (unameSnap.data() as { uid?: string }).uid;
      if (ownerUid && ownerUid !== currentUid) {
        const userData = await loadUserDoc(ownerUid);
        if (userData) {
          resultsMap.set(ownerUid, toFriendProfile(ownerUid, userData));
        }
      }
    }
  } catch {
    // ignore and continue
  }

  try {
    // 2. Prefix / substring scan across users
    const snap = await withTimeout(
      getDocs(query(collection(db, 'users'), limit(60))),
      3000
    );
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
        resultsMap.set(docSnap.id, toFriendProfile(docSnap.id, data));
      }
    });
  } catch {
    // ignore
  }

  return Array.from(resultsMap.values()).slice(0, 12);
}

export async function sendFriendRequestDoc(params: {
  fromUid: string;
  fromUsername?: string;
  fromDisplayName: string;
  fromPhotoURL?: string | null;
  to: FriendProfile;
}): Promise<FriendRequest | null> {
  const id = `${params.fromUid}_${params.to.uid}`;
  const req: FriendRequest = {
    id,
    fromUid: params.fromUid,
    fromUsername: params.fromUsername || '',
    fromDisplayName: params.fromDisplayName,
    fromPhotoURL: params.fromPhotoURL || null,
    toUid: params.to.uid,
    toUsername: params.to.username || '',
    toDisplayName: params.to.displayName,
    toPhotoURL: params.to.photoURL || null,
    status: 'pending',
    createdAt: Date.now(),
  };
  try {
    await withTimeout(setDoc(doc(db, 'friendRequests', id), req), 3000);
    return req;
  } catch {
    return null;
  }
}

export async function fetchUserFriendRequests(uid: string): Promise<{
  incoming: FriendRequest[];
  sent: FriendRequest[];
  acceptedFriendUids: string[];
}> {
  const incoming: FriendRequest[] = [];
  const sent: FriendRequest[] = [];
  const acceptedSet = new Set<string>();

  try {
    const [toSnap, fromSnap] = await Promise.all([
      withTimeout(
        getDocs(query(collection(db, 'friendRequests'), where('toUid', '==', uid))),
        3000
      ),
      withTimeout(
        getDocs(query(collection(db, 'friendRequests'), where('fromUid', '==', uid))),
        3000
      ),
    ]);

    toSnap.forEach((d) => {
      const data = d.data() as FriendRequest;
      if (data.status === 'pending') incoming.push(data);
      if (data.status === 'accepted') acceptedSet.add(data.fromUid);
    });

    fromSnap.forEach((d) => {
      const data = d.data() as FriendRequest;
      if (data.status === 'pending') sent.push(data);
      if (data.status === 'accepted') acceptedSet.add(data.toUid);
    });
  } catch {
    // ignore
  }

  return {
    incoming: incoming.sort((a, b) => b.createdAt - a.createdAt),
    sent: sent.sort((a, b) => b.createdAt - a.createdAt),
    acceptedFriendUids: Array.from(acceptedSet),
  };
}

export async function respondFriendRequestDoc(
  requestId: string,
  status: 'accepted' | 'declined'
): Promise<boolean> {
  try {
    await withTimeout(
      updateDoc(doc(db, 'friendRequests', requestId), { status }),
      3000
    );
    return true;
  } catch {
    return false;
  }
}
