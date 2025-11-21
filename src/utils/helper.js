// src/utils/helper.js
export const sampleRoutes = [
  { id:'r1', name:'Route 1 - Downtown', start:'Panjim', end:'Vasco', center:{lat:15.490, lng:73.820}, stops:['Main St','Market'] },
  { id:'r2', name:'Route 2 - East', start:'Mapusa', end:'Panjim', center:{lat:15.495, lng:73.835}, stops:['Museum','Station'] }
];

export function formatTime(ts) {
  const d = new Date(ts);
  return `${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')}`;
}
