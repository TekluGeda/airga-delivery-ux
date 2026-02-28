import { Search, MapPin, Box, Check, ChevronRight, Navigation as NavIcon, Loader2, Filter } from 'lucide-react';
import { useApp, DeliveryRequest } from '../store';
import { Button, Card, Badge, Input } from '../components/ui-core';
import { useState, useMemo, useEffect } from 'react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { GoogleMap, useLoadScript, Marker, InfoWindow } from '@react-google-maps/api';
import { calculateDistance, DEFAULT_CENTER, LatLng, cn } from '../lib/utils';

export const ProviderDashboard = () => {
  const { requests, updateRequestStatus } = useApp();
  const [filter, setFilter] = useState<'available' | 'my-jobs'>('available');
  const [currentLocation, setCurrentLocation] = useState<LatLng>(DEFAULT_CENTER);
  const [selectedJob, setSelectedJob] = useState<DeliveryRequest | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');

  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '',
  });

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setCurrentLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        () => {
          toast.error("Location access denied. Using default center.");
        }
      );
    }
  }, []);

  const sortedAvailableJobs = useMemo(() => {
    const available = requests.filter(r => r.status === 'pending');
    return available.sort((a, b) => {
      const distA = calculateDistance(currentLocation, a.pickupCoords);
      const distB = calculateDistance(currentLocation, b.pickupCoords);
      return distA - distB;
    });
  }, [requests, currentLocation]);

  const myJobs = requests.filter(r => r.providerId === 'current-provider' && r.status !== 'completed');

  const handleAcceptJob = (id: string) => {
    updateRequestStatus(id, 'accepted', 'current-provider');
    toast.success('Job Accepted! Proceed to pickup.');
    setFilter('my-jobs');
    setSelectedJob(null);
  };

  const handleUpdateStatus = (id: string, status: any) => {
    updateRequestStatus(id, status);
    toast.info(`Status updated: ${status.replace('-', ' ')}`);
  };

  if (loadError) return <div className="p-4 text-red-500">Error loading maps.</div>;

  return (
    <div className="flex flex-col gap-6 pb-24">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-black text-white uppercase tracking-tighter">Courier Node</h1>
        <div className="flex gap-2">
           <Button 
             variant="ghost" 
             size="sm" 
             className={cn("px-3 h-10 w-10 p-0", viewMode === 'map' ? 'bg-zinc-800 text-yellow-400' : 'text-zinc-400')}
             onClick={() => setViewMode(viewMode === 'list' ? 'map' : 'list')}
           >
             {viewMode === 'map' ? <Search className="h-4 w-4" /> : <MapPin className="h-4 w-4" />}
           </Button>
        </div>
      </div>

      <div className="flex p-1 bg-zinc-900/50 backdrop-blur-md rounded-2xl border border-zinc-800/50 shadow-inner">
        <button
          onClick={() => setFilter('available')}
          className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${filter === 'available' ? 'bg-yellow-400 text-black shadow-lg shadow-yellow-400/20' : 'text-zinc-500 hover:text-zinc-300'}`}
        >
          Nearby Offers
        </button>
        <button
          onClick={() => setFilter('my-jobs')}
          className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${filter === 'my-jobs' ? 'bg-yellow-400 text-black shadow-lg shadow-yellow-400/20' : 'text-zinc-500 hover:text-zinc-300'}`}
        >
          Active Tasks
        </button>
      </div>

      <AnimatePresence mode="wait">
        {filter === 'available' ? (
          viewMode === 'list' ? (
            <motion.div
              key="available-list"
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-4"
            >
              {sortedAvailableJobs.length === 0 ? (
                <div className="py-24 text-center text-zinc-600">
                  <div className="h-1 bg-zinc-900 w-16 mx-auto mb-6 rounded-full" />
                  <p className="font-bold uppercase tracking-tight">No Jobs Nearby</p>
                </div>
              ) : (
                sortedAvailableJobs.map(job => (
                  <Card key={job.id} className="group p-0 overflow-hidden bg-zinc-900/40 border-zinc-800/50 hover:border-yellow-400/30 transition-all">
                    <div className="p-5">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="font-black text-white text-lg tracking-tight">{job.itemType}</h3>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="outline">{job.weight}</Badge>
                            <span className="text-[10px] text-zinc-500 font-bold uppercase">
                              {calculateDistance(currentLocation, job.pickupCoords).toFixed(1)} KM AWAY
                            </span>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-xl font-black text-yellow-400">{job.paymentAmount} ETB</p>
                        </div>
                      </div>
                      
                      <div className="space-y-4 mb-6 relative">
                        <div className="absolute left-[7px] top-2 bottom-2 w-px bg-zinc-800" />
                        <div className="flex items-center gap-3 relative">
                          <div className="h-3.5 w-3.5 rounded-full bg-yellow-400 border-2 border-black z-10" />
                          <p className="text-xs text-zinc-400 truncate">{job.pickup}</p>
                        </div>
                        <div className="flex items-center gap-3 relative">
                          <div className="h-3.5 w-3.5 rounded-full bg-zinc-600 border-2 border-black z-10" />
                          <p className="text-xs text-zinc-400 truncate">{job.dropoff}</p>
                        </div>
                      </div>

                      <Button 
                        className="w-full py-4 font-black uppercase tracking-widest bg-white text-black hover:bg-yellow-400 rounded-xl"
                        onClick={() => handleAcceptJob(job.id)}
                      >
                        ACCEPT DELIVERY
                      </Button>
                    </div>
                  </Card>
                ))
              )}
            </motion.div>
          ) : (
            <motion.div 
              key="available-map"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="h-[60vh] rounded-2xl overflow-hidden border border-zinc-800 relative shadow-2xl"
            >
              {isLoaded ? (
                <GoogleMap
                  mapContainerStyle={{ width: '100%', height: '100%' }}
                  center={currentLocation}
                  zoom={13}
                  options={{ styles: mapStyles, disableDefaultUI: true }}
                >
                  <Marker 
                    position={currentLocation} 
                    icon={{ 
                      url: 'https://maps.google.com/mapfiles/ms/icons/blue-dot.png',
                      scaledSize: new google.maps.Size(40, 40)
                    }} 
                  />
                  {sortedAvailableJobs.map(job => (
                    <Marker
                      key={job.id}
                      position={job.pickupCoords}
                      onClick={() => setSelectedJob(job)}
                    />
                  ))}

                  {selectedJob && (
                    <InfoWindow
                      position={selectedJob.pickupCoords}
                      onCloseClick={() => setSelectedJob(null)}
                    >
                      <div className="p-2 min-w-[150px] text-black">
                        <h4 className="font-bold text-sm">{selectedJob.itemType}</h4>
                        <p className="text-xs font-black text-yellow-600">{selectedJob.paymentAmount} ETB</p>
                        <Button 
                          size="sm" 
                          className="w-full mt-2 h-7 text-[10px] bg-black text-white hover:bg-zinc-800"
                          onClick={() => handleAcceptJob(selectedJob.id)}
                        >
                          ACCEPT
                        </Button>
                      </div>
                    </InfoWindow>
                  )}
                </GoogleMap>
              ) : (
                <div className="flex items-center justify-center h-full bg-zinc-900">
                  <Loader2 className="animate-spin text-yellow-400" />
                </div>
              )}
            </motion.div>
          )
        ) : (
          <motion.div
            key="my-tasks"
            layout
            className="space-y-4"
          >
            {myJobs.length === 0 ? (
              <div className="py-24 text-center text-zinc-600">
                <p className="font-bold uppercase tracking-tight">No Active Tasks</p>
              </div>
            ) : (
              myJobs.map(job => (
                <Card key={job.id} className="p-5 bg-zinc-900/60 border-zinc-800 rounded-2xl">
                  <div className="flex justify-between items-center mb-4">
                    <Badge variant="info">{job.status.replace('-', ' ')}</Badge>
                    <span className="text-xs font-black text-zinc-500">#{job.id}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="bg-zinc-800/30 p-3 rounded-xl border border-zinc-800/50">
                      <p className="text-[9px] text-zinc-500 uppercase font-black">Item</p>
                      <p className="text-xs font-bold text-white">{job.itemType}</p>
                    </div>
                    <div className="bg-zinc-800/30 p-3 rounded-xl border border-zinc-800/50">
                      <p className="text-[9px] text-zinc-500 uppercase font-black">Payout</p>
                      <p className="text-xs font-bold text-yellow-400">{job.paymentAmount} ETB</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {job.status === 'accepted' && (
                      <Button 
                        className="w-full py-5 bg-yellow-400 text-black font-black uppercase tracking-widest rounded-xl transition-transform active:scale-95"
                        onClick={() => handleUpdateStatus(job.id, 'on-the-way')}
                      >
                        <NavIcon className="mr-2 h-4 w-4" /> START PICKUP
                      </Button>
                    )}
                    {job.status === 'on-the-way' && (
                      <Button 
                        className="w-full py-5 bg-green-500 text-white font-black uppercase tracking-widest rounded-xl transition-transform active:scale-95"
                        onClick={() => handleUpdateStatus(job.id, 'delivered')}
                      >
                        <Check className="mr-2 h-4 w-4" /> MARK DELIVERED
                      </Button>
                    )}
                    <Button 
                      variant="outline" 
                      className="w-full py-5 border-zinc-700 text-zinc-400 font-black text-[10px] uppercase tracking-widest rounded-xl"
                      onClick={() => window.open(`https://www.google.com/maps/dir/?api=1&destination=${job.pickupCoords.lat},${job.pickupCoords.lng}`, '_blank')}
                    >
                      <MapPin className="mr-2 h-4 w-4" /> OPEN NAVIGATION
                    </Button>
                  </div>
                </Card>
              ))
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const mapStyles = [
  { elementType: "geometry", stylers: [{ color: "#1a1a1a" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#1a1a1a" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#4a4a4a" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#000000" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#2c2c2c" }] },
  { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#3c3c3c" }] }
];