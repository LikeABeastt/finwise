import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  orderBy,
  getDocs,
  serverTimestamp,
  Timestamp,
  limit,
} from 'firebase/firestore';
import { db } from './firebase';
import { Transaction } from '../types';
import { startOfMonth, endOfMonth, format } from 'date-fns';

const COL = 'transactions';

export const addTransaction = async (
  uid: string,
  data: Omit<Transaction, 'id' | 'uid' | 'createdAt' | 'updatedAt'>
): Promise<string> => {
  const ref = await addDoc(collection(db, COL), {
    ...data,
    uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
};

export const updateTransaction = async (
  id: string,
  data: Partial<Transaction>
): Promise<void> => {
  await updateDoc(doc(db, COL, id), { ...data, updatedAt: serverTimestamp() });
};

export const deleteTransaction = async (id: string): Promise<void> => {
  await deleteDoc(doc(db, COL, id));
};

export const getTransactions = async (
  uid: string,
  options?: {
    startDate?: Date;
    endDate?: Date;
    type?: 'expense' | 'income';
    limitCount?: number;
  }
): Promise<Transaction[]> => {
  let q = query(
    collection(db, COL),
    where('uid', '==', uid),
    orderBy('date', 'desc')
  );

  if (options?.type) {
    q = query(q, where('type', '==', options.type));
  }
  if (options?.limitCount) {
    q = query(q, limit(options.limitCount));
  }

  const snap = await getDocs(q);
  const all = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Transaction));

  // Filter by date client-side for simplicity
  return all.filter((t) => {
    if (options?.startDate && t.date < format(options.startDate, 'yyyy-MM-dd')) return false;
    if (options?.endDate && t.date > format(options.endDate, 'yyyy-MM-dd')) return false;
    return true;
  });
};

export const getMonthlyTransactions = async (
  uid: string,
  year: number,
  month: number
): Promise<Transaction[]> => {
  const start = startOfMonth(new Date(year, month - 1));
  const end = endOfMonth(new Date(year, month - 1));
  return getTransactions(uid, { startDate: start, endDate: end });
};

export const getRecentTransactions = async (
  uid: string,
  count = 10
): Promise<Transaction[]> => {
  return getTransactions(uid, { limitCount: count });
};
