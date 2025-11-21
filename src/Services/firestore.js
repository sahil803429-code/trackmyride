// src/services/firestore.js

import {
  collection,
  getDocs,
  query,
  where,
  addDoc,
  doc,
  getDoc,
  updateDoc,
  deleteDoc
} from "firebase/firestore";

import { db } from "../configuration/firebase";   // Adjust path if needed

//-------------------------------------------
// 🚍 FETCH ALL ROUTES
//-------------------------------------------
export async function getRoutes() {
  try {
    const col = collection(db, "routes");
    const snap = await getDocs(col);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (err) {
    console.log("❌ Error fetching routes:", err);
    return [];
  }
}

//-------------------------------------------
// 🕒 FETCH ALL SCHEDULES
//-------------------------------------------
export async function getSchedules() {
  try {
    const col = collection(db, "schedules");
    const snap = await getDocs(col);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (err) {
    console.log("❌ Error fetching schedules:", err);
    return [];
  }
}

//-------------------------------------------
// 📍 FETCH ALL LIVE LOCATIONS
//-------------------------------------------
export async function getLiveLocations() {
  try {
    const col = collection(db, "live_locations");
    const snap = await getDocs(col);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (err) {
    console.log("❌ Error fetching live locations:", err);
    return [];
  }
}

//-------------------------------------------
// ➕ ADD ROUTE
//-------------------------------------------
export async function addRoute(data) {
  try {
    return await addDoc(collection(db, "routes"), data);
  } catch (err) {
    console.log("❌ Error adding route:", err);
  }
}

//-------------------------------------------
// ➕ ADD SCHEDULE
//-------------------------------------------
export async function addSchedule(data) {
  try {
    return await addDoc(collection(db, "schedules"), data);
  } catch (err) {
    console.log("❌ Error adding schedule:", err);
  }
}

//-------------------------------------------
// ➕ ADD LIVE LOCATION
//-------------------------------------------
export async function addLiveLocation(data) {
  try {
    return await addDoc(collection(db, "live_locations"), data);
  } catch (err) {
    console.log("❌ Error adding live location:", err);
  }
}

//-------------------------------------------
// 🔍 GET SINGLE DOCUMENT (Any Collection)
//-------------------------------------------
export async function getDocument(col, id) {
  try {
    const ref = doc(db, col, id);
    const snap = await getDoc(ref);
    if (snap.exists()) return { id: snap.id, ...snap.data() };
    return null;
  } catch (err) {
    console.log("❌ Error fetching document:", err);
  }
}

//-------------------------------------------
// ✏ UPDATE DOCUMENT
//-------------------------------------------
export async function updateDocument(col, id, data) {
  try {
    const ref = doc(db, col, id);
    return await updateDoc(ref, data);
  } catch (err) {
    console.log("❌ Error updating document:", err);
  }
}

//-------------------------------------------
// 🗑 DELETE DOCUMENT
//-------------------------------------------
export async function deleteDocument(col, id) {
  try {
    const ref = doc(db, col, id);
    return await deleteDoc(ref);
  } catch (err) {
    console.log("❌ Error deleting document:", err);
  }
}