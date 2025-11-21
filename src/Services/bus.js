// Simulated bus service: in production this will call Firestore or REST
endpoints
export async function fetchRoutes(){
return Promise.resolve(sampleRoutes);
}
