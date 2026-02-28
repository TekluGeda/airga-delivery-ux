import { PlusCircle, MapPin, Box, ChevronRight, Navigation as NavIcon, Search, Loader2 } from 'lucide-react';
import { useApp } from '../store';
import { Button, Input, Card, Badge } from '../components/ui-core';
import { useState, useCallback, useRef, useEffect } from 'react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { GoogleMap, useLoadScript, Marker, Autocomplete } from '@react-google-maps/api';
import { DEFAULT_CENTER, LatLng } from '../lib/utils';

const libraries: ("places" | "geometry" | "drawing" | "visualization")[] = ["places"];

export const RequesterDashboard = () => {
  const { requests, addRequest, updateRequestStatus, addTransaction } = useApp();
  const [view, setView] = useState<'list' | 'create'>('list');
  const [isMapActive, setIsMapActive] = useState<'pickup' | 'dropoff' | null>(null);
  const [userLocation, setUserLocation] = useState<LatLng>(DEFAULT_CENTER);
  
  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '',
    libraries,
  });

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        () => {
          console.log("Geolocation permission denied. Using default center.");
        }
      );
    }
  }, []);

  const [formData, setFormData] = useState({
    itemType: '',
    weight: '',
    pickup: '',
    dropoff: '',
    pickupCoords: DEFAULT_CENTER,
    dropoffCoords: DEFAULT_CENTER,
    paymentAmount: 0,
    paymentTerm: 'Prepaid' as const,
  });

  const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null);

  const onPlaceChanged = () => {
    if (autocompleteRef.current !== null) {
      const place = autocompleteRef.current.getPlace();
      if (place.geometry && place.geometry.location) {
        const newCoords = {
          lat: place.geometry.location.lat(),
          lng: place.geometry.location.lng()
        };
        const address = place.formatted_address || place.name || '';
        
        if (isMapActive === 'pickup') {
          setFormData(prev => ({ ...prev, pickup: address, pickupCoords: newCoords }));
        } else if (isMapActive === 'dropoff') {
          setFormData(prev => ({ ...prev, dropoff: address, dropoffCoords: newCoords }));
        }
        setIsMapActive(null);
      }
    }
  };

  const handleMapClick = useCallback((e: google.maps.MapMouseEvent) => {
    if (e.latLng && isMapActive) {
      const lat = e.latLng.lat();
      const lng = e.latLng.lng();
      const newCoords = { lat, lng };

      if (isMapActive === 'pickup') {
        setFormData(prev => ({ ...prev, pickup: `Location at ${lat.toFixed(4)}, ${lng.toFixed(4)}`, pickupCoords: newCoords }));
      } else {
        setFormData(prev => ({ ...prev, dropoff: `Location at ${lat.toFixed(4)}, ${lng.toFixed(4)}`, dropoffCoords: newCoords }));
      }
      setIsMapActive(null);
    }
  }, [isMapActive]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.itemType || !formData.pickup || !formData.dropoff || !formData.paymentAmount) {
      toast.error('Please fill all required fields');
      return;
    }

    toast.promise(
      new Promise((resolve) => setTimeout(resolve, 1500)),
      {
        loading: 'Processing Payment...',
        success: () => {
          addRequest({
            ...formData,
            requesterId: 'current-user',
          });
          addTransaction({
            requestId: 'new',
            amount: formData.paymentAmount,
            platform: 'Telebirr',
            status: 'completed',
            type: 'payment'
          });
          setView('list');
          setFormData({ 
            itemType: '', 
            weight: '', 
            pickup: '', 
            dropoff: '', 
            pickupCoords: DEFAULT_CENTER, 
            dropoffCoords: DEFAULT_CENTER, 
            paymentAmount: 0, 
            paymentTerm: 'Prepaid' 
          });
          return 'Request Posted Successfully!';
        },
        error: 'Payment failed',
      }
    );
  };

  const myRequests = requests.filter(r => r.requesterId === 'user1' || r.requesterId === 'current-user');

  if (loadError) return <div className="p-4 text-red-500">Error loading maps. Check your API key.</div>;

  return (
    <div className="flex flex-col gap-6 pb-24">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-black text-white uppercase">Dashboard</h1>
        <Button 
          variant={view === 'create' ? 'ghost' : 'primary'} 
          size="sm"
          onClick={() => setView(view === 'list' ? 'create' : 'list')}
        >
          {view === 'list' ? <><PlusCircle className="mr-2 h-4 w-4" /> New Request</> : 'Cancel'}
        </Button>
      </div>

      <AnimatePresence mode="wait">
        {view === 'create' ? (
          <motion.div
            key="create-form"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <Card className="space-y-4 border-zinc-800 bg-zinc-950/50 backdrop-blur-xl">
              <h2 className="text-lg font-bold text-yellow-400 flex items-center gap-2">
                <NavIcon className="h-5 w-5" /> Request Delivery
              </h2>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-3">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Item Details</label>
                  <Input 
                    placeholder="What are you sending?"
                    className="bg-zinc-900 border-zinc-800"
                    value={formData.itemType}
                    onChange={e => setFormData({...formData, itemType: e.target.value})}
                  />
                  <Input 
                    placeholder="Weight (e.g. 5kg)"
                    className="bg-zinc-900 border-zinc-800"
                    value={formData.weight}
                    onChange={e => setFormData({...formData, weight: e.target.value})}
                  />
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Route Details</label>
                  
                  <div className="relative">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 z-10">
                      <MapPin className="h-4 w-4 text-yellow-400" />
                    </div>
                    <Input 
                      placeholder="Pickup Location" 
                      className="pl-10 pr-12 bg-zinc-900 border-zinc-800 cursor-pointer"
                      value={formData.pickup}
                      readOnly
                      onClick={() => setIsMapActive('pickup')}
                    />
                    <button 
                      type="button"
                      onClick={() => setIsMapActive('pickup')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-yellow-400 transition-colors"
                    >
                      <Search className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="relative">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 z-10">
                      <MapPin className="h-4 w-4 text-zinc-500" />
                    </div>
                    <Input 
                      placeholder="Drop-off Location" 
                      className="pl-10 pr-12 bg-zinc-900 border-zinc-800 cursor-pointer"
                      value={formData.dropoff}
                      readOnly
                      onClick={() => setIsMapActive('dropoff')}
                    />
                    <button 
                      type="button"
                      onClick={() => setIsMapActive('dropoff')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-yellow-400 transition-colors"
                    >
                      <Search className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">Payment & Terms</label>
                  <div className="grid grid-cols-2 gap-2">
                    <Input 
                      type="number" 
                      placeholder="Amount (ETB)"
                      className="bg-zinc-900 border-zinc-800"
                      value={formData.paymentAmount || ''}
                      onChange={e => setFormData({...formData, paymentAmount: Number(e.target.value)})}
                    />
                    <select 
                      className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-white focus:ring-2 focus:ring-yellow-400 outline-none"
                      value={formData.paymentTerm}
                      onChange={e => setFormData({...formData, paymentTerm: e.target.value as any})}
                    >
                      <option value="Prepaid">Prepaid</option>
                      <option value="On Delivery">Cash On Delivery</option>
                    </select>
                  </div>
                </div>
                
                <div className="pt-4">
                  <Button type="submit" className="w-full py-6 text-lg font-black bg-yellow-400 text-black hover:bg-yellow-500 rounded-2xl shadow-xl shadow-yellow-400/20 transition-all">
                    CONFIRM & REQUEST
                  </Button>
                </div>
              </form>
            </Card>
          </motion.div>
        ) : (
          <motion.div
            key="list-view"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-4"
          >
            {myRequests.length === 0 ? (
              <div className="py-20 text-center text-zinc-600">
                <Box className="mx-auto h-16 w-16 opacity-10 mb-4" />
                <p className="font-medium">Your history is empty</p>
                <p className="text-xs mt-1 text-zinc-700">Start by requesting a delivery above</p>
              </div>
            ) : (
              myRequests.map((req) => (
                <Card key={req.id} className="group relative overflow-hidden bg-zinc-900/40 border-zinc-800/50 hover:border-yellow-400/30 transition-all cursor-default">
                  <div className="flex items-start gap-4 p-4">
                    <div className="h-12 w-12 rounded-2xl bg-zinc-800 flex items-center justify-center shrink-0 border border-zinc-700/50">
                      <Box className="h-6 w-6 text-yellow-400" />
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start">
                        <h3 className="font-bold text-white leading-none mb-2">{req.itemType}</h3>
                        <Badge className="text-[9px] px-2 py-0.5" variant={req.status === 'pending' ? 'warning' : 'success'}>
                          {req.status.toUpperCase()}
                        </Badge>
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs text-zinc-500 truncate flex items-center gap-1.5">
                          <MapPin className="h-3 w-3 text-yellow-500" /> {req.pickup}
                        </p>
                        <p className="text-xs text-zinc-500 truncate flex items-center gap-1.5">
                          <ChevronRight className="h-3 w-3 text-zinc-600" /> {req.dropoff}
                        </p>
                      </div>
                      <div className="mt-4 flex items-center justify-between">
                        <span className="text-xs font-black text-white">{req.paymentAmount} ETB</span>
                        {req.status === 'delivered' && (
                          <Button 
                            variant="primary" 
                            size="sm" 
                            className="h-7 text-[10px] font-bold bg-yellow-400 text-black hover:bg-yellow-500 px-4"
                            onClick={() => {
                              updateRequestStatus(req.id, 'completed');
                              toast.success('Transaction Completed');
                            }}
                          >
                            APPROVE
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Map Overlay Modal */}
      <AnimatePresence>
        {isMapActive && (
          <motion.div
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            className="fixed inset-0 z-[60] flex flex-col bg-black"
          >
            <div className="p-4 flex items-center gap-3 bg-zinc-950 border-b border-zinc-800">
              <button onClick={() => setIsMapActive(null)} className="p-2 hover:bg-zinc-900 rounded-full transition-colors">
                <ChevronRight className="h-6 w-6 rotate-180" />
              </button>
              <div className="flex-1">
                <h3 className="text-sm font-black uppercase tracking-tighter">
                  {isMapActive === 'pickup' ? 'Pickup Point' : 'Drop-off Point'}
                </h3>
              </div>
            </div>

            <div className="p-4 bg-zinc-950">
              {isLoaded ? (
                <Autocomplete
                  onLoad={(ref) => (autocompleteRef.current = ref)}
                  onPlaceChanged={onPlaceChanged}
                  options={{
                    strictBounds: false,
                  }}
                >
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
                    <Input 
                      placeholder="Search for a place..." 
                      className="pl-10 bg-zinc-900 border-zinc-800 text-sm py-5"
                      autoFocus
                    />
                  </div>
                </Autocomplete>
              ) : (
                <div className="flex items-center justify-center h-12 text-zinc-500">
                   <Loader2 className="animate-spin mr-2" />
                </div>
              )}
            </div>

            <div className="flex-1 relative">
              {isLoaded ? (
                <GoogleMap
                  mapContainerStyle={{ width: '100%', height: '100%' }}
                  center={isMapActive === 'pickup' ? formData.pickupCoords : formData.dropoffCoords}
                  zoom={15}
                  onClick={handleMapClick}
                  options={{
                    styles: mapStyles,
                    disableDefaultUI: true,
                  }}
                >
                  <Marker 
                    position={isMapActive === 'pickup' ? formData.pickupCoords : formData.dropoffCoords}
                    draggable
                    onDragEnd={(e) => {
                       if (e.latLng) {
                         const newCoords = { lat: e.latLng.lat(), lng: e.latLng.lng() };
                         if (isMapActive === 'pickup') {
                           setFormData(prev => ({ ...prev, pickupCoords: newCoords }));
                         } else {
                           setFormData(prev => ({ ...prev, dropoffCoords: newCoords }));
                         }
                       }
                    }}
                  />
                </GoogleMap>
              ) : (
                <div className="absolute inset-0 flex items-center justify-center bg-zinc-900">
                  <Loader2 className="h-8 w-8 animate-spin text-yellow-400" />
                </div>
              )}
              <div className="absolute bottom-10 left-0 right-0 px-6">
                <Button 
                  className="w-full py-5 text-sm font-black uppercase tracking-widest bg-yellow-400 text-black shadow-2xl shadow-yellow-400/20"
                  onClick={() => setIsMapActive(null)}
                >
                  SET THIS LOCATION
                </Button>
                <p className="text-center mt-4 text-[10px] text-zinc-500 font-bold uppercase tracking-wider">
                  Drag the pin to adjust precisely
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const mapStyles = [
  { elementType: "geometry", stylers: [{ color: "#18181b" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#18181b" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#71717a" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#000000" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#27272a" }] },
  { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#3f3f46" }] },
  { featureType: "poi", elementType: "labels.text.fill", stylers: [{ color: "#a1a1aa" }] }
];