export type EmployeeStatus = 'Online' | 'Offline' | 'Idle' | 'Visiting';

export interface Employee {
  id: string;
  name: string;
  photo: string;
  employeeId: string;
  designation: string;
  phone: string;
  email: string;
  currentStatus: EmployeeStatus;
  battery: number; // percentage
  internet: '5G' | '4G' | 'Wifi' | 'Disconnected';
  gpsAccuracy: number; // in meters
  speed: number; // in km/h
  distanceToday: number; // in km
  workingHoursToday: number; // in hours
  currentAddress: string;
  lat: number;
  lng: number;
  routeId: string;
  manager: string;
  assignedCounters: string[]; // Counter IDs
}

export type CounterCategory = 'Supermarket' | 'Grocery' | 'Pharmacy' | 'Wholesale';

export interface Counter {
  id: string;
  name: string;
  owner: string;
  phone: string;
  address: string;
  category: CounterCategory;
  assignedEmployeeId: string;
  lat: number;
  lng: number;
  monthlyPerformance: number; // percentage index 0-100
  lastVisitDate?: string;
  lastVisitedBy?: string;
  totalOrdersCount: number;
  totalRevenue: number;
}

export interface OrderItem {
  id: string;
  productName: string;
  quantity: number;
  price: number;
}

export type OrderStatus = 'Draft' | 'Pending' | 'Approved' | 'Dispatched' | 'Delivered';

export interface Order {
  id: string;
  invoiceNumber: string;
  customerName: string;
  counterId: string;
  employeeId: string;
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  date: string; // ISO string
  notes?: string;
  approvalFlow: {
    status: 'Pending' | 'Approved' | 'Rejected';
    approvedBy?: string;
    approvedAt?: string;
  };
  checkInPhoto?: string;
  entryTime?: string;
  exitTime?: string;
  paymentTerms?: string;
  deliveryDate?: string;
}

export interface Route {
  id: string;
  name: string;
  employeeId: string;
  counterIds: string[]; // Sequence of counter visits
  pathPoints: [number, number][]; // Lat-Lng coordinates for path rendering
  distanceKm: number;
  durationMins: number;
}

export type AttendanceStatus = 'Present' | 'Late' | 'Early Exit' | 'Leave' | 'Absent';

export interface Attendance {
  id: string;
  employeeId: string;
  date: string; // YYYY-MM-DD
  checkInTime?: string; // HH:MM
  checkOutTime?: string;
  status: AttendanceStatus;
  gpsVerified: boolean;
  photoVerified: boolean;
  checkInPhoto?: string;
  workingHours: number;
}

export interface Customer {
  id: string;
  name: string;
  owner: string;
  phone: string;
  email: string;
  address: string;
  totalRevenue: number;
  outstandingAmount: number;
  lat: number;
  lng: number;
  lastContactDate: string;
}

export interface Salary {
  id: string;
  employeeId: string;
  month: string; // YYYY-MM
  baseSalary: number;
  travelAllowance: number;
  bonus: number;
  penalty: number;
  payStatus: 'Paid' | 'Pending';
}

export type NotificationCategory = 'GPS' | 'Order' | 'Attendance' | 'System';
export type NotificationPriority = 'Low' | 'Medium' | 'High';

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timestamp: string; // ISO string
  status: 'Unread' | 'Read';
  category: NotificationCategory;
  priority: NotificationPriority;
  employeeId?: string;
}
