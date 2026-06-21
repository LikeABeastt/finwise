import {
  collection, addDoc, updateDoc, deleteDoc,
  doc, query, where, getDocs, serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import { Budget } from '../types';

const COL = 'budgets';

export const addBudget = async (uid: string, data: Omit<Budget, 'id' | 'uid' | 'createdAt' | 'updatedAt'>): Promise<string> => {
  const ref = await addDoc(collection(db, COL), {
    ...data, uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
};

export const updateBudget = async (id: string, data: Partial<Budget>): Promise<void> => {
  await updateDoc(doc(db, COL, id), { ...data, updatedAt: serverTimestamp() });
};

export const deleteBudget = async (id: string): Promise<void> => {
  await deleteDoc(doc(db, COL, id));
};

export const getBudgets = async (uid: string): Promise<Budget[]> => {
  const q = query(collection(db, COL), where('uid', '==', uid));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Budget));
};
