// src/services/seedFirestore.js
import { addRoute, addSchedule, addLiveLocation } from './firestore.js';

export async function seedSampleData() {
  try {
    // sample routes
    const r1 = await addRoute({
      name: 'City Express 101',
      start: 'Panjim',
      end: 'Vasco',
      busNumber: 'GA-01-XY-2020',
      center: { lat: 15.4900, lng: 73.8200 },
      stops: ['Panjim', 'Bambolim', 'Verna', 'Vasco']
    });
    const r2 = await addRoute({
      name: 'Coastal Line 202',
      start: 'Mapusa',
      end: 'Panjim',
      busNumber: 'GA-03-AM-4501',
      center: { lat: 15.5000, lng: 73.8200 },
      stops: ['Mapusa', 'Porvorim', 'Panjim']
    });

    // schedules
    await addSchedule({ routeId: r1.id, routeName: 'City Express 101', time: '07:30 AM', days: 'Mon-Sat', frequency: '20m' });
    await addSchedule({ routeId: r2.id, routeName: 'Coastal Line 202', time: '08:00 AM', days: 'Daily', frequency: '30m' });

    // live locations
    await addLiveLocation({ busId: 'GA-01-XY-2020', lat: 15.4900, lng: 73.8200, speed: 40, lastUpdated: new Date() });

    alert('Sample data added to Firestore.');
  } catch (e) {
    alert('Seed failed: ' + e.message);
  }
}

// default export used by Profile screen
export { seedSampleData };
