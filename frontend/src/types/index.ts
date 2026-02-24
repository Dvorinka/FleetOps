export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
  status: 'ACTIVE' | 'INACTIVE';
  lastLogin?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Role {
  id: number;
  name: 'ADMIN' | 'MANAGER' | 'EMPLOYEE';
}

export interface Asset {
  id: number;
  name: string;
  type: string;
  licensePlate?: string;
  vin?: string;
  year?: number;
  make?: string;
  model?: string;
  status: AssetStatus;
  createdAt: string;
  updatedAt: string;
}

export interface AssetStatus {
  id: number;
  name: 'AVAILABLE' | 'RESERVED' | 'IN_USE' | 'MAINTENANCE' | 'RETIRED';
}

export interface Reservation {
  id: number;
  user: User;
  asset: Asset;
  startTime: string;
  endTime: string;
  status: ReservationStatus;
  purpose?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReservationStatus {
  id: number;
  name: 'PENDING' | 'APPROVED' | 'REJECTED' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface CreateAssetRequest {
  name: string;
  type: string;
  licensePlate?: string;
  vin?: string;
  year?: number;
  make?: string;
  model?: string;
}

export interface UpdateAssetRequest {
  name?: string;
  type?: string;
  licensePlate?: string;
  vin?: string;
  year?: number;
  make?: string;
  model?: string;
  status?: AssetStatus;
}

export interface CreateReservationRequest {
  assetId: number;
  startTime: string;
  endTime: string;
  purpose?: string;
}

export interface UpdateReservationRequest {
  status?: ReservationStatus;
  purpose?: string;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}
