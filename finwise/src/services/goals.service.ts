import {
  collection, addDoc, updateDoc, deleteDoc,
  doc, query, where, getDocs, serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import { Goal } from '../types';

const COL = 'goals';

export const addGoal = async (uid: string, data: Omit<Goal, 'id' | 'uid' | 'createdAt' | 'updatedAt'>): Promise<string> => {
  const ref = await addDoc(collection(db, COL), {
    ...data, uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
};

export const updateGoal = async (id: string, data: Partial<Goal>): Promise<void> => {
  await updateDoc(doc(db, COL, id), { ...data, updatedAt: serverTimestamp() });
};

export const deleteGoal = async (id: string): Promise<void> => {
  await deleteDoc(doc(db, COL, id));
};

export const getGoals = async (uid: string): Promise<Goal[]> => {
  const q = query(collection(db, COL), where('uid', '==', uid), where('isCompleted', '==', false));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Goal));
};

export const getAllGoals = async (uid: string): Promise<Goal[]> => {
  const q = query(collection(db, COL), where('uid', '==', uid));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Goal));
};
