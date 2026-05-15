import { Machine, RentalRequest, User } from '../types';

const INITIAL_MACHINES: Machine[] = [
  {
    id: '1',
    name: 'Mahindra Tractor 575',
    type: 'Tractor',
    description: 'Powerful tractor for plowing and heavy duty work.',
    pricePerHour: 500,
    location: 'Bangalore Rural',
    availability: true,
    condition: 'Excellent',
    ownerName: 'Ramesh Rao',
  },
  {
    id: '2',
    name: 'John Deere Harvester',
    type: 'Harvester',
    description: 'Efficient harvester for rice and wheat crops.',
    pricePerHour: 1200,
    location: 'Kolar',
    availability: true,
    condition: 'Good',
    ownerName: 'Suresh Gowda',
  },
  {
    id: '3',
    name: 'Rotavator',
    type: 'Tiller',
    description: 'Perfect for soil preparation and pulverization.',
    pricePerHour: 300,
    location: 'Tumkur',
    availability: true,
    condition: 'New',
    ownerName: 'Manju Nath',
  },
  {
    id: '4',
    name: 'Seed Drill',
    type: 'Drill',
    description: 'Precision seeding for optimal crop yield.',
    pricePerHour: 250,
    location: 'Mysore',
    availability: true,
    condition: 'Maintained',
    ownerName: 'Anil Kumar',
  }
];

export const LocalDb = {
  getMachines: (): Machine[] => {
    const data = localStorage.getItem('machines');
    if (!data) {
      localStorage.setItem('machines', JSON.stringify(INITIAL_MACHINES));
      return INITIAL_MACHINES;
    }
    return JSON.parse(data);
  },

  addMachine: (machine: Machine) => {
    const machines = LocalDb.getMachines();
    machines.push(machine);
    localStorage.setItem('machines', JSON.stringify(machines));
  },

  getRequests: (): RentalRequest[] => {
    const data = localStorage.getItem('requests');
    return data ? JSON.parse(data) : [];
  },

  addRequest: (request: RentalRequest) => {
    const requests = LocalDb.getRequests();
    requests.push(request);
    localStorage.setItem('requests', JSON.stringify(requests));
  },

  getUser: (): User | null => {
    const data = localStorage.getItem('user');
    return data ? JSON.parse(data) : null;
  },

  saveUser: (user: User) => {
    localStorage.setItem('user', JSON.stringify(user));
  }
};
