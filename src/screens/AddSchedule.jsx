import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { collection, addDoc, getDocs } from 'firebase/firestore';
import { db } from '../configuration/firebase';

const AddSchedule = ({ navigation }) => {
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingRoutes, setLoadingRoutes] = useState(true);
  
  const [formData, setFormData] = useState({
    routeId: '',
    routeName: '',
    departureTime: '',
    capacity: '',
    duration: '',
    busNumber: '',
  });

  useEffect(() => {
    fetchRoutes();
  }, []);

  const fetchRoutes = async () => {
    try {
      const routesSnapshot = await getDocs(collection(db, 'routes'));
      const routesData = routesSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setRoutes(routesData);
    } catch (error) {
      console.error('Error fetching routes:', error);
      Alert.alert('Error', 'Failed to load routes');
    } finally {
      setLoadingRoutes(false);
    }
  };

  const handleRouteSelect = (route) => {
    setFormData({
      ...formData,
      routeId: route.id,
      routeName: route.name || route.start,
    });
  };

  const validateForm = () => {
    if (!formData.routeId) {
      Alert.alert('Error', 'Please select a route');
      return false;
    }
    if (!formData.departureTime) {
      Alert.alert('Error', 'Please enter departure time');
      return false;
    }
    
    // Validate time format (HH:MM)
    const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
    if (!timeRegex.test(formData.departureTime)) {
      Alert.alert('Error', 'Invalid time format. Use HH:MM (e.g., 09:30)');
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const scheduleData = {
        routeId: formData.routeId,
        departureTime: formData.departureTime,
        capacity: formData.capacity ? parseInt(formData.capacity) : 40,
        duration: formData.duration || '45 min',
        busNumber: formData.busNumber || '',
        createdAt: new Date().toISOString(),
      };

      await addDoc(collection(db, 'schedules'), scheduleData);
      
      Alert.alert(
        'Success',
        'Schedule added successfully!',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack()
          }
        ]
      );

      // Reset form
      setFormData({
        routeId: '',
        routeName: '',
        departureTime: '',
        capacity: '',
        duration: '',
        busNumber: '',
      });
    } catch (error) {
      console.error('Error adding schedule:', error);
      Alert.alert('Error', 'Failed to add schedule. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (loadingRoutes) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4A90E2" />
        <Text style={styles.loadingText}>Loading routes...</Text>
      </View>
    );
  }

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
          <Text style={styles.headerTitle}>Add Schedule</Text>
          <Text style={styles.headerSubtitle}>Create a new bus schedule</Text>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Route Selection */}
        <View style={styles.section}>
          <Text style={styles.label}>
            Select Route <Text style={styles.required}>*</Text>
          </Text>
          {routes.length === 0 ? (
            <View style={styles.noRoutesCard}>
              <Icon name="alert-circle-outline" size={40} color="#ccc" />
              <Text style={styles.noRoutesText}>No routes available</Text>
              <Text style={styles.noRoutesSubtext}>Add a route first</Text>
              <TouchableOpacity 
                style={styles.addRouteButton}
                onPress={() => navigation.navigate('AddRoute')}
              >
                <Text style={styles.addRouteButtonText}>Add Route</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              style={styles.routeScroll}
            >
              {routes.map((route) => (
                <TouchableOpacity
                  key={route.id}
                  style={[
                    styles.routeCard,
                    formData.routeId === route.id && styles.routeCardSelected
                  ]}
                  onPress={() => handleRouteSelect(route)}
                >
                  <Icon 
                    name="bus" 
                    size={24} 
                    color={formData.routeId === route.id ? '#fff' : '#4A90E2'} 
                  />
                  <Text style={[
                    styles.routeCardName,
                    formData.routeId === route.id && styles.routeCardNameSelected
                  ]}>
                    {route.name || route.start}
                  </Text>
                  <Text style={[
                    styles.routeCardDesc,
                    formData.routeId === route.id && styles.routeCardDescSelected
                  ]}>
                    {route.start} → {route.end}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
        </View>

        {/* Departure Time */}
        <View style={styles.section}>
          <Text style={styles.label}>
            Departure Time <Text style={styles.required}>*</Text>
          </Text>
          <View style={styles.inputContainer}>
            <Icon name="time-outline" size={20} color="#666" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="e.g., 09:30"
              placeholderTextColor="#999"
              value={formData.departureTime}
              onChangeText={(text) => setFormData({...formData, departureTime: text})}
              keyboardType="numbers-and-punctuation"
              maxLength={5}
            />
          </View>
          <Text style={styles.hint}>Format: HH:MM (24-hour format)</Text>
        </View>

        {/* Capacity */}
        <View style={styles.section}>
          <Text style={styles.label}>Capacity (Seats)</Text>
          <View style={styles.inputContainer}>
            <Icon name="people-outline" size={20} color="#666" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="e.g., 40"
              placeholderTextColor="#999"
              value={formData.capacity}
              onChangeText={(text) => setFormData({...formData, capacity: text})}
              keyboardType="numeric"
            />
          </View>
        </View>

        {/* Duration */}
        <View style={styles.section}>
          <Text style={styles.label}>Duration</Text>
          <View style={styles.inputContainer}>
            <Icon name="hourglass-outline" size={20} color="#666" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="e.g., 45 min"
              placeholderTextColor="#999"
              value={formData.duration}
              onChangeText={(text) => setFormData({...formData, duration: text})}
            />
          </View>
        </View>

        {/* Bus Number */}
        <View style={styles.section}>
          <Text style={styles.label}>Bus Number (Optional)</Text>
          <View style={styles.inputContainer}>
            <Icon name="bus-outline" size={20} color="#666" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="e.g., MH-01-1234"
              placeholderTextColor="#999"
              value={formData.busNumber}
              onChangeText={(text) => setFormData({...formData, busNumber: text})}
            />
          </View>
        </View>

        {/* Submit Button */}
        <TouchableOpacity 
          style={[styles.submitButton, loading && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Icon name="checkmark-circle" size={24} color="#fff" />
              <Text style={styles.submitButtonText}>Add Schedule</Text>
            </>
          )}
        </TouchableOpacity>

        <View style={styles.bottomSpace} />
      </ScrollView>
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
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginRight: 15,
  },
  headerContent: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#fff',
    marginTop: 5,
    opacity: 0.9,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  section: {
    marginBottom: 25,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
  },
  required: {
    color: '#dc3545',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 15,
    fontSize: 16,
    color: '#333',
  },
  hint: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
    fontStyle: 'italic',
  },
  routeScroll: {
    marginTop: 10,
  },
  routeCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    marginRight: 12,
    minWidth: 150,
    borderWidth: 2,
    borderColor: '#ddd',
    alignItems: 'center',
  },
  routeCardSelected: {
    backgroundColor: '#4A90E2',
    borderColor: '#4A90E2',
  },
  routeCardName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 8,
  },
  routeCardNameSelected: {
    color: '#fff',
  },
  routeCardDesc: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
    textAlign: 'center',
  },
  routeCardDescSelected: {
    color: '#fff',
    opacity: 0.9,
  },
  noRoutesCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 30,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  noRoutesText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#999',
    marginTop: 10,
  },
  noRoutesSubtext: {
    fontSize: 14,
    color: '#bbb',
    marginTop: 5,
  },
  addRouteButton: {
    backgroundColor: '#4A90E2',
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginTop: 15,
  },
  addRouteButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  submitButton: {
    backgroundColor: '#28a745',
    borderRadius: 12,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  submitButtonDisabled: {
    backgroundColor: '#ccc',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 10,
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
  bottomSpace: {
    height: 30,
  },
});

export default AddSchedule;