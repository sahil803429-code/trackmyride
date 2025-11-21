// src/components/MapComponent.jsx

import React, { useEffect, useState } from "react";
import { View, StyleSheet, ActivityIndicator, Image, PermissionsAndroid, Platform } from "react-native";
import MapView, { Marker } from "react-native-maps";
import Geolocation from "@react-native-community/geolocation";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "../configuration/firebase";
import { colors } from "../configuration/theme";
export default function MapComponent({ busId }) {
  const [region, setRegion] = useState(null);
  const [busLocation, setBusLocation] = useState(null);

  // ----------------------------------------------------------
  // REQUEST LOCATION PERMISSION (Android native)
  // ----------------------------------------------------------
  const requestLocationPermission = async () => {
    if (Platform.OS === "android") {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        console.warn(err);
        return false;
      }
    }
    return true;
  };

  // ----------------------------------------------------------
  // GET USER CURRENT LOCATION
  // ----------------------------------------------------------
  useEffect(() => {
    async function loadLocation() {
      const hasPermission = await requestLocationPermission();
      if (!hasPermission) return;

      Geolocation.getCurrentPosition(
        (pos) => {
          setRegion({
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          });
        },
        (error) => console.log("Location Error:", error),
        { enableHighAccuracy: true, timeout: 15000 }
      );
    }

    loadLocation();
  }, []);

  // ----------------------------------------------------------
  // FETCH LIVE BUS LOCATION (FIRESTORE)
  // ----------------------------------------------------------
  useEffect(() => {
    if (!busId) return;

    const unsub = onSnapshot(doc(db, "live_bus_locations", busId), (snapshot) => {
      if (snapshot.exists()) {
        setBusLocation(snapshot.data());
      }
    });

    return () => unsub();
  }, [busId]);

  if (!region) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <MapView
      style={styles.map}
      initialRegion={region}
      showsUserLocation={true}
      followUserLocation={true}
    >
      {/* BUS MARKER */}
      {busLocation && (
        <Marker
          coordinate={{
            latitude: busLocation.latitude,
            longitude: busLocation.longitude,
          }}
          title="Bus Live Location"
          description="Tracking in real-time"
        >
          <Image
            source={require("../../assets/bus_icon.png")}
            style={{ width: 40, height: 40 }}
            resizeMode="contain"
          />
        </Marker>
      )}
    </MapView>
  );
}

const styles = StyleSheet.create({
  map: { flex: 1 },
  loading: { flex: 1, justifyContent: "center", alignItems: "center" },
});
