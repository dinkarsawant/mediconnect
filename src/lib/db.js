import { db } from './firebase';
import { ref, onValue, push, set, update, remove, get } from 'firebase/database';

export const add = async (collection, data) => {
  const newRef = push(ref(db, collection));
  await set(newRef, { ...data, id: newRef.key, createdAt: new Date().toISOString() });
  return { ...data, id: newRef.key };
};

export const updateDoc = async (collection, id, patch) => {
  const docRef = ref(db, `${collection}/${id}`);
  await update(docRef, { ...patch, updatedAt: new Date().toISOString() });
};

export const subscribe = (collection, callback) => {
  const collectionRef = ref(db, collection);
  return onValue(collectionRef, (snapshot) => {
    const data = snapshot.val();
    callback(data ? Object.values(data) : []);
  });
};

export const subscribeWhere = (collection, field, value, callback) => {
  const collectionRef = ref(db, collection);
  return onValue(collectionRef, (snapshot) => {
    const data = snapshot.val();
    if (data) {
      const arr = Object.values(data);
      callback(arr.filter(item => item[field] === value));
    } else {
      callback([]);
    }
  });
};