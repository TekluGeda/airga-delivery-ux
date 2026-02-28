import { createContext, useContext, useState, ReactNode } from 'react';
import { LatLng } from './lib/utils';

export type UserRole = 'requester' | 'provider' | 'admin';

export interface DeliveryRequest {
  id: string;
  itemType: string;
  weight: string;
  pickup: string;
  dropoff: string;
  pickupCoords: LatLng;
  dropoffCoords: LatLng;
  paymentAmount: number;
  paymentTerm: 'Prepaid' | 'On Delivery';
  status: 'pending' | 'accepted' | 'on-the-way' | 'delivered' | 'completed';
  requesterId: string;
  providerId?: string;
  createdAt: Date;
}

export interface Transaction {
  id: string;
  requestId: string;
  amount: number;
  platform: 'Telebirr' | 'Mpesa';
  status: 'pending' | 'completed';
  timestamp: Date;
  type: 'payment' | 'payout';
}

interface AppContextType {
  role: UserRole;
  setRole: (role: UserRole) => void;
  requests: DeliveryRequest[];
  addRequest: (request: Omit<DeliveryRequest, 'id' | 'createdAt' | 'status'>) => void;
  updateRequestStatus: (id: string, status: DeliveryRequest['status'], providerId?: string) => void;
  transactions: Transaction[];
  addTransaction: (tx: Omit<Transaction, 'id' | 'timestamp'>) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [role, setRole] = useState<UserRole>('requester');
  const [requests, setRequests] = useState<DeliveryRequest[]>([
    {
      id: '1',
      itemType: 'Electronics',
      weight: '2kg',
      pickup: 'Bole, Addis Ababa',
      dropoff: 'Casanchis, Addis Ababa',
      pickupCoords: { lat: 8.9806, lng: 38.7891 },
      dropoffCoords: { lat: 9.0192, lng: 38.7525 },
      paymentAmount: 250,
      paymentTerm: 'Prepaid',
      status: 'pending',
      requesterId: 'user1',
      createdAt: new Date(),
    },
    {
      id: '2',
      itemType: 'Documents',
      weight: '0.5kg',
      pickup: 'Piazza',
      dropoff: 'Mexico Square',
      pickupCoords: { lat: 9.0322, lng: 38.7495 },
      dropoffCoords: { lat: 9.0105, lng: 38.7401 },
      paymentAmount: 150,
      paymentTerm: 'On Delivery',
      status: 'pending',
      requesterId: 'user1',
      createdAt: new Date(),
    }
  ]);

  const [transactions, setTransactions] = useState<Transaction[]>([
    { id: 'tx1', requestId: '1', amount: 250, platform: 'Telebirr', status: 'completed', timestamp: new Date(), type: 'payment' }
  ]);

  const addRequest = (req: Omit<DeliveryRequest, 'id' | 'createdAt' | 'status'>) => {
    const newReq: DeliveryRequest = {
      ...req,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date(),
      status: 'pending',
    };
    setRequests([newReq, ...requests]);
  };

  const updateRequestStatus = (id: string, status: DeliveryRequest['status'], providerId?: string) => {
    setRequests(prev => prev.map(req => 
      req.id === id ? { ...req, status, providerId: providerId || req.providerId } : req
    ));
  };

  const addTransaction = (tx: Omit<Transaction, 'id' | 'timestamp'>) => {
    const newTx: Transaction = {
      ...tx,
      id: 'tx' + Math.random().toString(36).substr(2, 5),
      timestamp: new Date(),
    };
    setTransactions([newTx, ...transactions]);
  };

  return (
    <AppContext.Provider value={{ role, setRole, requests, addRequest, updateRequestStatus, transactions, addTransaction }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};