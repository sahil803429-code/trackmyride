import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { collection, getDocs, query, limit } from 'firebase/firestore';
import { db } from '../../configuration/firebase.js';
import { AuthContext } from '../context/AuthContext';

const Home = ({ navigation }) => {
  const { userProfile } = useContext(AuthContext);
  const [routes, setRoutes] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [activeRoutes, setActiveRoutes] = useState(0);

  useEffect(() => {
    fetchRoutes();
  }, []);

  const fetchRoutes = async () => {
    try {
      const routesQuery = query(collection(db, 'routes'), limit(3));
      const querySnapshot = await getDocs(routesQuery);
      const routesData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setRoutes(routesData);
      setActiveRoutes(routesData.length);
    } catch (error) {
      console.error('Error fetching routes:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchRoutes();
    setRefreshing(false);
  };

  const QuickActionCard = ({ icon, title, color, onPress }) => (
    <TouchableOpacity style={[styles.actionCard, { borderLeftColor: color }]} onPress={onPress}>
      <Icon name={icon} size={32} color={color} />
      <Text style={styles.actionTitle}>{title}</Text>
    </TouchableOpacity>
  );

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hello, {userProfile?.name || 'User'}!</Text>
          <Text style={styles.subGreeting}>Track your bus in real-time</Text>
        </View>
        <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
          <Icon name="person-circle-outline" size={40} color="#4A90E2" />
        </TouchableOpacity>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Icon name="bus-outline" size={30} color="#4A90E2" />
          <Text style={styles.statNumber}>{activeRoutes}</Text>
          <Text style={styles.statLabel}>Active Routes</Text>
        </View>
        <View style={styles.statCard}>
          <Icon name="time-outline" size={30} color="#28a745" />
          <Text style={styles.statNumber}>5</Text>
          <Text style={styles.statLabel}>Nearby Buses</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        
        <QuickActionCard 
          icon="location"
          title="Track Live Location"
          color="#FF6B6B"
          onPress={() => navigation.navigate('LiveLocation')}
        />
        
        <QuickActionCard 
          icon="calendar"
          title="View Schedule"
          color="#4ECDC4"
          onPress={() => navigation.navigate('Schedule')}
        />
        
        <QuickActionCard 
          icon="map"
          title="Browse Routes"
          color="#FFD93D"
          onPress={() => navigation.navigate('Routes')}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Popular Routes</Text>
        {routes.length > 0 ? (
          routes.map((route) => (
            <TouchableOpacity 
              key={route.id}
              style={styles.routeCard}
              onPress={() => navigation.navigate('RouteDetails', { route })}
            >
              <View style={styles.routeIcon}>
                <Icon name="bus" size={24} color="#4A90E2" />
              </View>
              <View style={styles.routeInfo}>
                <Text style={styles.routeName}>{route.name}</Text>
                <Text style={styles.routeDesc}>{route.from} → {route.to}</Text>
              </View>
              <Icon name="chevron-forward" size={24} color="#999" />
            </TouchableOpacity>
          ))
        ) : (
          <Text style={styles.noDataText}>No routes available</Text>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
    paddingTop: 50,
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  subGreeting: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  statsContainer: {
    flexDirection: 'row',
    padding: 20,
    gap: 15,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  statNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 10,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 12,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginLeft: 15,
  },
  routeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  routeIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
  },
  routeInfo: {
    flex: 1,
    marginLeft: 15,
  },
  routeName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  routeDesc: {
    fontSize: 14,
    color: '#666',
    marginTop: 3,
  },
  noDataText: {
    textAlign: 'center',
    color: '#999',
    fontSize: 14,
    marginTop: 20,
  },
});

export default Home;