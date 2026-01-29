import { create } from 'zustand';
import { User } from '@/types';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  signup: (data: { email: string; password: string; name: string; role: User['role'] }) => Promise<boolean>;
  clearError: () => void;
}

const mockUsers: User[] = [
  {
    id: '1',
    email: 'admin@warehouse.com',
    name: 'Ahmed Benali',
    role: 'admin',
    warehouseId: 'wh-1',
    avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
    phone: '+212 600 123 456',
    isActive: true,
    createdAt: new Date('2024-01-15'),
  },
  {
    id: '2',
    email: 'manager@warehouse.com',
    name: 'Sara Mansouri',
    role: 'manager',
    warehouseId: 'wh-1',
    avatar: 'https://randomuser.me/api/portraits/women/44.jpg',
    phone: '+212 600 789 012',
    isActive: true,
    createdAt: new Date('2024-02-20'),
  },
  {
    id: '3',
    email: 'staff@warehouse.com',
    name: 'Youssef Alami',
    role: 'warehouse_staff',
    warehouseId: 'wh-1',
    avatar: 'https://randomuser.me/api/portraits/men/55.jpg',
    phone: '+212 600 345 678',
    isActive: true,
    createdAt: new Date('2024-03-10'),
  },
];

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,

  login: async (email: string, password: string) => {
    set({ isLoading: true, error: null });
    
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 1500));
    
    const user = mockUsers.find((u) => u.email.toLowerCase() === email.toLowerCase());
    
    if (user && password.length >= 6) {
      set({ user, isAuthenticated: true, isLoading: false });
      return true;
    } else {
      set({ error: 'Invalid email or password', isLoading: false });
      return false;
    }
  },

  logout: () => {
    set({ user: null, isAuthenticated: false, error: null });
  },

  signup: async (data) => {
    set({ isLoading: true, error: null });
    
    await new Promise((resolve) => setTimeout(resolve, 1500));
    
    const existingUser = mockUsers.find((u) => u.email.toLowerCase() === data.email.toLowerCase());
    
    if (existingUser) {
      set({ error: 'Email already exists', isLoading: false });
      return false;
    }
    
    const newUser: User = {
      id: String(mockUsers.length + 1),
      email: data.email,
      name: data.name,
      role: data.role,
      warehouseId: 'wh-1',
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(data.name)}&background=d97706&color=fff&size=200`,
      phone: '',
      isActive: true,
      createdAt: new Date(),
    };
    
    mockUsers.push(newUser);
    set({ user: newUser, isAuthenticated: true, isLoading: false });
    return true;
  },

  clearError: () => set({ error: null }),
}));