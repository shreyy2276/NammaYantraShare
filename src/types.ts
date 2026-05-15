export interface Machine {
  id: string;
  name: string;
  type: string;
  description: string;
  pricePerHour: number;
  location: string;
  availability: boolean;
  condition: string;
  ownerName: string;
  imageUrl?: string;
}

export interface User {
  id: string;
  name: string;
  phone: string;
  role: 'OWNER' | 'FARMER';
}

export interface RentalRequest {
  id: string;
  machineId: string;
  userId: string;
  durationHours: number;
  totalPrice: number;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Completed';
  requestDate: number;
}
