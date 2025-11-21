// src/Api/busApi.js

import { collection, getDocs, doc, getDoc } from "firebase/firestore";
import { db } from "../configuration/firebase";
import { COLLECTIONS } from "./config";

// Get all buses
export const getAllBuses = async () => {
  const busRef = collection(db, COLLECTIONS.BUSES);
  const snapshot = await getDocs(busRef);

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
};

// Get a single bus by ID
export const getBusById = async (busId) => {
  const busRef = doc(db, COLLECTIONS.BUSES, busId);
  const snapshot = await getDoc(busRef);

  if (!snapshot.exists()) return null;

  return { id: snapshot.id, ...snapshot.data() };
};