import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../configuration/firebase';

const RouteDetails = ({ route, navigation }) => {
  const routeData = route.params?.route;
  const [stops, setStops] = useState([]);
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    fetchStops();
  }, []);

  const fetchStops = async () => {
    try {
      const stopsQuery = query(
        collection(db, 'stops'),
        where('routeId', '==', routeData.id)
      );
      const querySnapshot = await getDocs(stopsQuery);
      const stopsData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      // Sort by order
      stopsData.sort((a, b) => (a.order || 0) - (b.order || 0));
      setStops(stopsData);
    } catch (error) {
      console.error('Error fetching stops:', error);
    }
  };

  const handleStartTracking = () => {
    navigation.navigate('LiveLocation');
  };

  const toggleFavorite = () => {
    setIsFavorite(!isFavorite);
    Alert.alert(
      isFavorite ? 'Removed from Favorites' : 'Added to Favorites',
      isFavorite 
        ? 'This route has been removed from your favorites' 
        : 'This route has been added to your favorites'
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Icon name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>{routeData.name}</Text>
          <Text style={styles.headerSubtitle}>Route Details</Text>
        </View>

        <TouchableOpacity 
          style={styles.favoriteButton}
          onPress={toggleFavorite}
        >
          <Icon 
            name={isFavorite ? "heart" : "heart-outline"} 
            size={24} 
            color={isFavorite ? "#FF6B6B" : "#fff"} 
          />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Icon name="location" size={20} color="#28a745" />
              <View style={styles.infoTextContainer}>
                <Text style={styles.infoLabel}>From</Text>
                <Text style={styles.infoValue}>{routeData.from}</Text>
              </View>
            </View>
            
            <View style={styles.infoItem}>
              <Icon name="location" size={20} color="#dc3545" />
              <View style={styles.infoTextContainer}>
                <Text style={styles.infoLabel}>To</Text>
                <Text style={styles.infoValue}>{routeData.to}</Text>
              </View>
            </View>
          </View>

          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Icon name="time-outline" size={18} color="#4A90E2" />
              <Text style={styles.metaText}>{routeData.duration || '45 min'}</Text>
            </View>
            
            <View style={styles.metaItem}>
              <Icon name="navigate-outline" size={18} color="#4A90E2" />
              <Text style={styles.metaText}>{routeData.distance || '15 km'}</Text>
            </View>
            
            <View style={styles.metaItem}>
              <Icon name="cash-outline" size={18} color="#4A90E2" />
              <Text style={styles.metaText}>₹{routeData.fare || '20'}</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Bus Stops ({stops.length})</Text>
          
          {stops.length > 0 ? (
            stops.map((stop, index) => (
              <View key={stop.id} style={styles.stopItem}>
                <View style={styles.stopIndicator}>
                  <View style={[
                    styles.stopDot,
                    index === 0 && styles.startDot,
                    index === stops.length - 1 && styles.endDot
                  ]} />
                  {index < stops.length - 1 && <View style={styles.stopLine} />}
                </View>
                
                <View style={styles.stopContent}>
                  <Text style={styles.stopName}>{stop.name}</Text>
                  {stop.time && (
                    <Text style={styles.stopTime}>{stop.time}</Text>
                  )}
                  {stop.address && (
                    <Text style={styles.stopAddress}>{stop.address}</Text>
                  )}
                </View>
              </View>
            ))
          ) : (
            <Text style={styles.noStopsText}>No stops available</Text>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Additional Information</Text>
          
          <View style={styles.additionalInfo}>
            <View style={styles.additionalItem}>
              <Icon name="people-outline" size={20} color="#666" />
              <Text style={styles.additionalText}>Seating Capacity: 40</Text>
            </View>
            
            <View style={styles.additionalItem}>
              <Icon name="wifi-outline" size={20} color="#666" />
              <Text style={styles.additionalText}>WiFi Available</Text>
            </View>
            
            <View style={styles.additionalItem}>
              <Icon name="snow-outline" size={20} color="#666" />
              <Text style={styles.additionalText}>AC Bus</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity 
          style={styles.trackButton}
          onPress={handleStartTracking}
        >
          <Icon name="navigate" size={24} color="#fff" />
          <Text style={styles.trackButtonText}>Track Bus Live</Text>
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
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 15,
  },
  backButton: {
    padding: 5,
  },
  headerContent: {
    flex: 1,
    marginLeft: 15,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.9,
    marginTop: 2,
  },
  favoriteButton: {
    padding: 5,
  },
  content: {
    flex: 1,
  },
  infoCard: {
    backgroundColor: '#fff',
    margin: 15,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  infoRow: {
    flexDirection: 'row',
    gap: 20,
    marginBottom: 20,
  },
  infoItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoTextContainer: {
    marginLeft: 10,
  },
  infoLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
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
  section: {
    backgroundColor: '#fff',
    marginHorizontal: 15,
    marginBottom: 15,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  stopItem: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  stopIndicator: {
    alignItems: 'center',
    marginRight: 15,
  },
  stopDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#4A90E2',
    borderWidth: 2,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  startDot: {
    backgroundColor: '#28a745',
  },
  endDot: {
    backgroundColor: '#dc3545',
  },
  stopLine: {
    width: 2,
    flex: 1,
    backgroundColor: '#ddd',
    marginVertical: 4,
  },
  stopContent: {
    flex: 1,
  },
  stopName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 3,
  },
  stopTime: {
    fontSize: 13,
    color: '#4A90E2',
    marginBottom: 2,
  },
  stopAddress: {
    fontSize: 12,
    color: '#999',
  },
  noStopsText: {
    textAlign: 'center',
    color: '#999',
    fontSize: 14,
    padding: 20,
  },
  additionalInfo: {
    gap: 15,
  },
  additionalItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  additionalText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 12,
  },
  footer: {
    backgroundColor: '#fff',
    padding: 15,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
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
  trackButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default RouteDetails;