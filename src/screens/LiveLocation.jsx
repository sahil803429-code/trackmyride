import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import Icon from 'react-native-vector-icons/Ionicons';

const LiveLocation = () => {
  const [location, setLocation] = useState(null);
  const [tracking, setTracking] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busLocation, setBusLocation] = useState({
    latitude: 15.4909,
    longitude: 73.8278,
  });

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Location permission is required to track buses');
        setLoading(false);
        return;
      }

      let userLocation = await Location.getCurrentPositionAsync({});
      setLocation({
        latitude: userLocation.coords.latitude,
        longitude: userLocation.coords.longitude,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      });
      setLoading(false);
    })();
  }, []);

  // Simulate bus movement
  useEffect(() => {
    if (tracking) {
      const interval = setInterval(() => {
        setBusLocation(prev => ({
          latitude: prev.latitude + (Math.random() - 0.5) * 0.001,
          longitude: prev.longitude + (Math.random() - 0.5) * 0.001,
        }));
      }, 3000);

      return () => clearInterval(interval);
    }
  }, [tracking]);

  const toggleTracking = () => {
    setTracking(!tracking);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4A90E2" />
        <Text style={styles.loadingText}>Loading map...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Live Bus Tracking</Text>
        <Text style={styles.headerSubtitle}>Track your bus in real-time</Text>
      </View>

      {location && (
        <MapView
          provider={PROVIDER_GOOGLE}
          style={styles.map}
          initialRegion={location}
          showsUserLocation={true}
          showsMyLocationButton={true}
        >
          {tracking && (
            <Marker
              coordinate={busLocation}
              title="Bus Location"
              description="Route 1 - Panaji to Margao"
            >
              <View style={styles.busMarker}>
                <Icon name="bus" size={30} color="#fff" />
              </View>
            </Marker>
          )}
        </MapView>
      )}

      <View style={styles.infoCard}>
        <View style={styles.infoRow}>
          <Icon name="bus" size={24} color="#4A90E2" />
          <View style={styles.infoText}>
            <Text style={styles.infoTitle}>Route 1</Text>
            <Text style={styles.infoSubtitle}>Panaji to Margao</Text>
          </View>
        </View>

        <View style={styles.statusContainer}>
          <View style={[styles.statusDot, tracking && styles.activeDot]} />
          <Text style={styles.statusText}>
            {tracking ? 'Tracking Active' : 'Not Tracking'}
          </Text>
        </View>

        {tracking && (
          <View style={styles.metaContainer}>
            <View style={styles.metaItem}>
              <Icon name="speedometer-outline" size={18} color="#666" />
              <Text style={styles.metaText}>45 km/h</Text>
            </View>
            <View style={styles.metaItem}>
              <Icon name="time-outline" size={18} color="#666" />
              <Text style={styles.metaText}>15 min away</Text>
            </View>
          </View>
        )}

        <TouchableOpacity
          style={[styles.trackButton, tracking && styles.stopButton]}
          onPress={toggleTracking}
        >
          <Icon 
            name={tracking ? "stop-circle" : "play-circle"} 
            size={24} 
            color="#fff" 
          />
          <Text style={styles.trackButtonText}>
            {tracking ? 'Stop Tracking' : 'Start Tracking'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#4A90E2',
    padding: 20,
    paddingTop: 50,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#fff',
    marginTop: 5,
    opacity: 0.9,
  },
  map: {
    flex: 1,
  },
  busMarker: {
    backgroundColor: '#4A90E2',
    padding: 10,
    borderRadius: 25,
    borderWidth: 3,
    borderColor: '#fff',
  },
  infoCard: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  infoText: {
    marginLeft: 15,
    flex: 1,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  infoSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#999',
    marginRight: 8,
  },
  activeDot: {
    backgroundColor: '#28a745',
  },
  statusText: {
    fontSize: 14,
    color: '#666',
  },
  metaContainer: {
    flexDirection: 'row',
    gap: 20,
    marginBottom: 15,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 6,
  },
  trackButton: {
    backgroundColor: '#4A90E2',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    borderRadius: 10,
    gap: 10,
  },
  stopButton: {
    backgroundColor: '#dc3545',
  },
  trackButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
});

export default LiveLocation;