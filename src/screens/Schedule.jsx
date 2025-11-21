import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '../configuration/firebase';

const Schedule = () => {
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRoute, setSelectedRoute] = useState('all');
  const [routes, setRoutes] = useState([]);

  useEffect(() => {
    fetchRoutesAndSchedules();
  }, []);

  const fetchRoutesAndSchedules = async () => {
    try {
      // Fetch routes
      const routesSnapshot = await getDocs(collection(db, 'routes'));
      const routesData = routesSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setRoutes(routesData);

      // Fetch schedules
      const schedulesSnapshot = await getDocs(collection(db, 'schedules'));
      const schedulesData = schedulesSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      // Sort by time
      schedulesData.sort((a, b) => {
        const timeA = a.departureTime || a.time || '00:00';
        const timeB = b.departureTime || b.time || '00:00';
        return timeA.localeCompare(timeB);
      });
      
      setSchedules(schedulesData);
      console.log('Fetched schedules:', schedulesData);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getFilteredSchedules = () => {
    if (selectedRoute === 'all') {
      return schedules;
    }
    return schedules.filter(schedule => schedule.routeId === selectedRoute);
  };

  const isTimePassed = (timeString) => {
    if (!timeString) return false;
    
    const now = new Date();
    const [hours, minutes] = timeString.split(':').map(num => parseInt(num));
    const scheduleTime = new Date();
    scheduleTime.setHours(hours, minutes, 0, 0);
    
    return scheduleTime < now;
  };

  const renderScheduleItem = ({ item }) => {
    const route = routes.find(r => r.id === item.routeId);
    
    // Get the time from either departureTime or time field
    const displayTime = item.departureTime || item.time || 'N/A';
    const isPassed = isTimePassed(displayTime);
    // In Schedule.jsx, add before </View>:
<TouchableOpacity 
  style={styles.fab}
  onPress={() => navigation.navigate('AddSchedule')}
>
  <Icon name="add" size={30} color="#fff" />
</TouchableOpacity>

    return (
      <View style={[styles.scheduleCard, isPassed && styles.passedSchedule]}>
        <View style={styles.timeContainer}>
          <Text style={[styles.time, isPassed && styles.passedText]}>
            {displayTime}
          </Text>
          {!isPassed && displayTime !== 'N/A' && (
            <View style={styles.statusBadge}>
              <Text style={styles.statusText}>Active</Text>
            </View>
          )}
        </View>

        <View style={styles.scheduleInfo}>
          <View style={styles.routeHeader}>
            <Icon 
              name="bus" 
              size={20} 
              color={isPassed ? '#999' : '#4A90E2'} 
            />
            <Text style={[styles.routeName, isPassed && styles.passedText]}>
              {route?.name || item.routeName || 'Unknown Route'}
            </Text>
          </View>

          <View style={styles.routeDetails}>
            <View style={styles.locationRow}>
              <Icon name="location" size={14} color="#28a745" />
              <Text style={[styles.locationText, isPassed && styles.passedText]}>
                {route?.start || route?.from || item.from || 'N/A'}
              </Text>
            </View>
            <Icon name="arrow-down" size={14} color="#999" style={styles.arrowDown} />
            <View style={styles.locationRow}>
              <Icon name="location" size={14} color="#dc3545" />
              <Text style={[styles.locationText, isPassed && styles.passedText]}>
                {route?.end || route?.to || item.to || 'N/A'}
              </Text>
            </View>
          </View>

          <View style={styles.metaInfo}>
            <View style={styles.metaItem}>
              <Icon name="people-outline" size={14} color="#666" />
              <Text style={styles.metaText}>
                {item.capacity || route?.capacity || 40} seats
              </Text>
            </View>
            <View style={styles.metaItem}>
              <Icon name="time-outline" size={14} color="#666" />
              <Text style={styles.metaText}>
                {item.duration || route?.duration || '45 min'}
              </Text>
            </View>
            {item.busNumber && (
              <View style={styles.metaItem}>
                <Icon name="bus-outline" size={14} color="#666" />
                <Text style={styles.metaText}>{item.busNumber}</Text>
              </View>
            )}
          </View>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4A90E2" />
        <Text style={styles.loadingText}>Loading schedules...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Bus Schedule</Text>
        <Text style={styles.headerSubtitle}>Today's timings</Text>
      </View>

      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[styles.filterButton, selectedRoute === 'all' && styles.activeFilter]}
          onPress={() => setSelectedRoute('all')}
        >
          <Text style={[styles.filterText, selectedRoute === 'all' && styles.activeFilterText]}>
            All Routes ({schedules.length})
          </Text>
        </TouchableOpacity>
        {routes.slice(0, 2).map((route) => (
          <TouchableOpacity
            key={route.id}
            style={[styles.filterButton, selectedRoute === route.id && styles.activeFilter]}
            onPress={() => setSelectedRoute(route.id)}
          >
            <Text style={[styles.filterText, selectedRoute === route.id && styles.activeFilterText]}>
              {route.name}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={getFilteredSchedules()}
        renderItem={renderScheduleItem}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="calendar-outline" size={60} color="#ccc" />
            <Text style={styles.emptyText}>No schedules available</Text>
            <Text style={styles.emptySubtext}>Add schedules in Firebase to see them here</Text>
          </View>
        }
      />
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
  filterContainer: {
    flexDirection: 'row',
    padding: 15,
    gap: 10,
    flexWrap: 'wrap',
  },
  filterButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  activeFilter: {
    backgroundColor: '#4A90E2',
    borderColor: '#4A90E2',
  },
  filterText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
  },
  activeFilterText: {
    color: '#fff',
  },
  listContainer: {
    padding: 15,
    flexGrow: 1,
  },
  scheduleCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  passedSchedule: {
    opacity: 0.5,
  },
  timeContainer: {
    alignItems: 'center',
    marginRight: 15,
    minWidth: 70,
  },
  time: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4A90E2',
  },
  passedText: {
    color: '#999',
  },
  statusBadge: {
    backgroundColor: '#28a745',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginTop: 5,
  },
  statusText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  scheduleInfo: {
    flex: 1,
  },
  routeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  routeName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginLeft: 8,
  },
  routeDetails: {
    marginBottom: 8,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  locationText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 6,
  },
  arrowDown: {
    marginLeft: 7,
    marginBottom: 2,
  },
  metaInfo: {
    flexDirection: 'row',
    gap: 15,
    flexWrap: 'wrap',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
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
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 50,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#999',
    marginTop: 15,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#bbb',
    marginTop: 5,
  },
});

export default Schedule;