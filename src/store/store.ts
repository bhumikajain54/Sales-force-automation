import { create } from 'zustand';
import type { Employee, Counter, Order, Route, Attendance, Customer, Salary, OrderItem } from '../types';
import { generateMockDataset, PRODUCTS_LIST } from '../mock-data';
import { useNotificationStore } from './notificationStore';
import toast from 'react-hot-toast';

interface SystemSettings {
  workingHoursStart: string;
  workingHoursEnd: string;
  gpsUpdateInterval: number; // in seconds
  checkInRadius: number; // in meters
  mileageRate: number; // dollars per km
  automaticAttendance: boolean;
}

interface SFAState {
  // Database tables
  employees: Employee[];
  counters: Counter[];
  orders: Order[];
  routes: Route[];
  attendance: Attendance[];
  salaries: Salary[];
  customers: Customer[];
  
  // Selection states
  selectedEmployeeId: string | null;
  selectedCounterId: string | null;
  selectedOrderId: string | null;
  selectedCustomerId: string | null;
  
  // Simulation states
  isSimulationActive: boolean;
  simulationSpeed: number; // 1 | 2 | 5 | 10
  systemSettings: SystemSettings;
  
  // Initialize Database
  initializeDatabase: () => void;

  // Setters
  setSelectedEmployeeId: (id: string | null) => void;
  setSelectedCounterId: (id: string | null) => void;
  setSelectedOrderId: (id: string | null) => void;
  setSelectedCustomerId: (id: string | null) => void;
  
  // Actions
  toggleSimulation: () => void;
  setSimulationSpeed: (speed: number) => void;
  runSimulationStep: () => void;

  // Mutation actions (Simulated API endpoints)
  addOrder: (order: Omit<Order, 'id' | 'invoiceNumber' | 'date' | 'approvalFlow'>) => void;
  updateOrderStatus: (orderId: string, status: Order['status'], managerName?: string) => void;
  addCounter: (counter: Omit<Counter, 'id' | 'totalOrdersCount' | 'totalRevenue' | 'monthlyPerformance'>) => void;
  updateCounter: (id: string, updates: Partial<Counter>) => void;
  addEmployee: (employee: Omit<Employee, 'id' | 'battery' | 'internet' | 'gpsAccuracy' | 'speed' | 'distanceToday' | 'workingHoursToday' | 'currentAddress' | 'lat' | 'lng'>) => void;
  updateEmployee: (id: string, updates: Partial<Employee>) => void;
  assignRoute: (employeeId: string, routeId: string) => void;
  updateSettings: (settings: Partial<SystemSettings>) => void;
  processSalaryPayment: (salaryId: string) => void;

  // Executive Portal States
  executiveRepId: string | null;
  isDayStarted: boolean;
  dayStartTime: string | null;
  activeCheckInCounterId: string | null;
  activeVisit: { counterId: string; photo: string; entryTime: string } | null;
  offlineMode: boolean;
  offlineQueue: any[];

  // Executive Portal Actions
  executiveLogin: (repId: string) => void;
  executiveLogout: () => void;
  startDay: (battery: number, address: string) => void;
  endDay: () => void;
  checkInCounter: (counterId: string, photo: string, entryTime: string) => boolean;
  submitExecutiveOrder: (orderItems: OrderItem[], discount: number, remarks: string, paymentTerms: string) => void;
  logNoOrder: (counterId: string, reason: string, remarks: string) => void;
  toggleOfflineMode: () => void;
  syncOfflineData: () => void;

  // Admin Portal Actions
  isAdminLoggedIn: boolean;
  adminLogin: () => void;
  adminLogout: () => void;
  registeredAdmin: { email: string; password: string; name: string } | null;
  registerAdmin: (name: string, email: string, password: string) => void;
}

// Key for LocalStorage
const STORAGE_KEY = 'bharat_sfa_db_v5';

export const useSalesStore = create<SFAState>((set, get) => {
  return {
    employees: [],
    counters: [],
    orders: [],
    routes: [],
    attendance: [],
    salaries: [],
    customers: [],
    selectedEmployeeId: null,
    selectedCounterId: null,
    selectedOrderId: null,
    selectedCustomerId: null,
    isSimulationActive: false,
    simulationSpeed: 1,
    systemSettings: {
      workingHoursStart: '09:00',
      workingHoursEnd: '17:00',
      gpsUpdateInterval: 10,
      checkInRadius: 100,
      mileageRate: 0.45,
      automaticAttendance: true,
    },
    executiveRepId: null,
    isDayStarted: false,
    dayStartTime: null,
    activeCheckInCounterId: null,
    activeVisit: null,
    offlineMode: false,
    offlineQueue: [],

    initializeDatabase: () => {
      if (typeof window === 'undefined') return;
      const cached = localStorage.getItem(STORAGE_KEY);
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          set(parsed);
          // Set preloaded notifications into notification store too
          if (parsed.notifications) {
            useNotificationStore.getState().setNotifications(parsed.notifications);
          }
          return;
        } catch (e) {
          console.error("Failed to parse cached database. Generating fresh mock data.");
        }
      }

      // Generate fresh data
      const freshData = generateMockDataset();
      set({
        employees: freshData.employees,
        counters: freshData.counters,
        orders: freshData.orders,
        routes: freshData.routes,
        attendance: freshData.attendance,
        salaries: freshData.salaries,
        customers: freshData.customers,
      });

      // Hydrate Notification store
      useNotificationStore.getState().setNotifications(freshData.notifications);
      
      // Save
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        employees: freshData.employees,
        counters: freshData.counters,
        orders: freshData.orders,
        routes: freshData.routes,
        attendance: freshData.attendance,
        salaries: freshData.salaries,
        customers: freshData.customers,
      }));
    },

    setSelectedEmployeeId: (id) => set({ selectedEmployeeId: id }),
    setSelectedCounterId: (id) => set({ selectedCounterId: id }),
    setSelectedOrderId: (id) => set({ selectedOrderId: id }),
    setSelectedCustomerId: (id) => set({ selectedCustomerId: id }),

    toggleSimulation: () => set((state) => ({ isSimulationActive: !state.isSimulationActive })),
    setSimulationSpeed: (speed) => set({ simulationSpeed: speed }),

    runSimulationStep: () => {
      const { employees, counters, routes, orders, customers, simulationSpeed } = get();
      let dbUpdated = false;

      // Base step sizes in Lat/Lng degrees (multiplied by speed)
      // 0.0003 is ~30m, which gives a nice visible movement speed on the map
      const stepFactor = 0.00025 * simulationSpeed;

      const updatedEmployees = employees.map((emp) => {
        if (emp.currentStatus === 'Offline') return emp;

        dbUpdated = true;
        
        // Find employee route
        const route = routes.find((r) => r.id === emp.routeId);
        if (!route || route.counterIds.length === 0) {
          // No counters assigned, just set Idle
          return {
            ...emp,
            currentStatus: 'Idle' as const,
            speed: 0,
            currentAddress: 'Idle at main office'
          };
        }

        // Determine next target counter.
        // We find the employee's current target by checking the index of counters.
        // For simulation simplicity, we find the first counter that hasn't been visited in the last 2 hours.
        // Or we just find the closest counter in their list.
        let targetCounter: Counter | undefined;

        for (let i = 0; i < route.counterIds.length; i++) {
          const cId = route.counterIds[i];
          const ctr = counters.find((c) => c.id === cId);
          if (ctr) {
            // Check if last visited is today
            const isVisitedToday = ctr.lastVisitDate && 
              new Date(ctr.lastVisitDate).toDateString() === new Date().toDateString();
            
            if (!isVisitedToday) {
              targetCounter = ctr;
              break;
            }
          }
        }

        // If all counters are visited today, head back to the first one (circular route)
        if (!targetCounter) {
          const firstCtrId = route.counterIds[0];
          targetCounter = counters.find((c) => c.id === firstCtrId);
        }

        if (!targetCounter) return emp;

        // Calculate distance vectors to the target
        const dLat = targetCounter.lat - emp.lat;
        const dLng = targetCounter.lng - emp.lng;
        const distanceDegrees = Math.sqrt(dLat * dLat + dLng * dLng);

        // Convert degrees to approximate meters (1 degree ~ 111,000m)
        const distanceMeters = distanceDegrees * 111320;

        // Decrease battery slightly
        const batteryLoss = 0.02 * simulationSpeed;
        const nextBattery = Math.max(2, Math.round(emp.battery - batteryLoss));

        // Network telemetry changes randomly
        const netOptions: Employee['internet'][] = ['5G', '4G', 'Wifi', '4G'];
        const nextInternet = Math.random() > 0.95 ? netOptions[Math.floor(Math.random() * netOptions.length)] : emp.internet;

        // If close enough to target (under 80 meters)
        if (distanceMeters < 80) {
          // Employee arrived at counter!
          if (emp.currentStatus === 'Visiting') {
            // Already visiting, let's simulate checking out after a short duration
            // We simulate checkout with a 25% chance per tick * speed
            if (Math.random() * simulationSpeed > 0.3) {
              // Checkout!
              // Update lastVisitDate of counter
              const updatedCounters = get().counters.map(c => 
                c.id === targetCounter!.id 
                  ? { ...c, lastVisitDate: new Date().toISOString() } 
                  : c
              );

              // 70% chance to generate an order on visit checkout
              if (Math.random() > 0.3) {
                // Generate simulated order
                const itemsCount = Math.floor(Math.random() * 3) + 1;
                const items: OrderItem[] = [];
                let orderTotal = 0;

                for (let i = 0; i < itemsCount; i++) {
                  const prod = PRODUCTS_LIST[Math.floor(Math.random() * PRODUCTS_LIST.length)];
                  const qty = Math.floor(Math.random() * 5) + 1;
                  items.push({
                    id: `item-${Date.now()}-${i}`,
                    productName: prod.name,
                    quantity: qty,
                    price: prod.price
                  });
                  orderTotal += qty * prod.price;
                }

                const invoiceNo = Math.floor(100000 + Math.random() * 900000);
                const newOrder: Order = {
                  id: `ord-${invoiceNo}`,
                  invoiceNumber: `INV-${invoiceNo}`,
                  customerName: targetCounter.name,
                  counterId: targetCounter.id,
                  employeeId: emp.id,
                  items,
                  totalAmount: parseFloat(orderTotal.toFixed(2)),
                  status: 'Pending',
                  date: new Date().toISOString(),
                  notes: 'Order created automatically by field representative.',
                  approvalFlow: {
                    status: 'Pending'
                  }
                };

                // Add to orders
                const updatedOrders = [newOrder, ...orders];
                
                // Add order stats to customer
                const updatedCustomers = customers.map(cust => {
                  if (cust.name === targetCounter!.name) {
                    return {
                      ...cust,
                      totalRevenue: parseFloat((cust.totalRevenue + orderTotal).toFixed(2)),
                      lastContactDate: new Date().toISOString()
                    };
                  }
                  return cust;
                });

                // Update counter metrics
                const finalCounters = updatedCounters.map(c => 
                  c.id === targetCounter!.id 
                    ? { ...c, totalOrdersCount: c.totalOrdersCount + 1, totalRevenue: parseFloat((c.totalRevenue + orderTotal).toFixed(2)) } 
                    : c
                );

                // Update store state
                set({
                  orders: updatedOrders,
                  customers: updatedCustomers,
                  counters: finalCounters
                });

                // Trigger App Notification
                useNotificationStore.getState().addNotification({
                  title: 'Order Placed',
                  message: `${emp.name} created Order ${newOrder.invoiceNumber} ($${newOrder.totalAmount}) at ${targetCounter.name}.`,
                  category: 'Order',
                  priority: 'Medium',
                  employeeId: emp.id
                });
              }

              // Notify checkout
              useNotificationStore.getState().addNotification({
                title: 'Counter Visit Completed',
                message: `${emp.name} checked out of ${targetCounter.name} after completing verification.`,
                category: 'GPS',
                priority: 'Low',
                employeeId: emp.id
              });

              return {
                ...emp,
                currentStatus: 'Online' as const,
                speed: Math.floor(Math.random() * 15) + 15,
                currentAddress: `Leaving ${targetCounter.name}`,
                battery: nextBattery,
                internet: nextInternet
              };
            }

            // Still visiting
            return {
              ...emp,
              speed: 0,
              battery: nextBattery,
              internet: nextInternet,
              currentAddress: `Conducting audit at ${targetCounter.name}`
            };
          } else {
            // First time arriving, change status to Visiting
            useNotificationStore.getState().addNotification({
              title: 'Counter Check-In',
              message: `${emp.name} arrived at ${targetCounter.name} (GPS Verified).`,
              category: 'GPS',
              priority: 'Low',
              employeeId: emp.id
            });

            // Update attendance record for today
            const todayStr = new Date().toISOString().split('T')[0];
            const hasAtt = get().attendance.find(a => a.employeeId === emp.id && a.date === todayStr);
            if (!hasAtt) {
              const newAtt: Attendance = {
                id: `att-sim-${Date.now()}-${emp.id}`,
                employeeId: emp.id,
                date: todayStr,
                checkInTime: new Date().toTimeString().split(' ')[0].substring(0, 5),
                status: 'Present',
                gpsVerified: true,
                photoVerified: true,
                checkInPhoto: emp.photo,
                workingHours: 0.1
              };
              set(state => ({ attendance: [...state.attendance, newAtt] }));
            } else {
              // Update working hours
              set(state => ({
                attendance: state.attendance.map(a => 
                  a.employeeId === emp.id && a.date === todayStr
                    ? { ...a, workingHours: parseFloat((a.workingHours + 0.1).toFixed(2)) }
                    : a
                )
              }));
            }

            return {
              ...emp,
              currentStatus: 'Visiting' as const,
              speed: 0,
              battery: nextBattery,
              internet: nextInternet,
              currentAddress: `Checked in at ${targetCounter.name}`
            };
          }
        }

        // En route - move closer to target
        let nextLat = emp.lat;
        let nextLng = emp.lng;

        if (distanceDegrees <= stepFactor) {
          // Snap to target coordinates
          nextLat = targetCounter.lat;
          nextLng = targetCounter.lng;
        } else {
          // Interpolate step
          const ratio = stepFactor / distanceDegrees;
          nextLat = emp.lat + dLat * ratio;
          nextLng = emp.lng + dLng * ratio;
        }

        const stepDistanceKm = stepFactor * 111.32; // degrees to km
        const nextDistanceToday = parseFloat((emp.distanceToday + stepDistanceKm).toFixed(2));
        const nextWorkingHours = parseFloat((emp.workingHoursToday + (0.01 * simulationSpeed)).toFixed(2));

        return {
          ...emp,
          lat: nextLat,
          lng: nextLng,
          currentStatus: 'Online' as const,
          speed: Math.floor(Math.random() * 20) + 20, // 20-40 km/h
          distanceToday: nextDistanceToday,
          workingHoursToday: nextWorkingHours,
          currentAddress: `On Route: Heading to ${targetCounter.name}`,
          battery: nextBattery,
          internet: nextInternet,
          gpsAccuracy: Math.floor(Math.random() * 4) + 3 // 3-7 meters
        };
      });

      if (dbUpdated) {
        set({ employees: updatedEmployees });
        
        // Persist to local storage
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
          employees: updatedEmployees,
          counters: get().counters,
          orders: get().orders,
          routes: get().routes,
          attendance: get().attendance,
          salaries: get().salaries,
          customers: get().customers,
        }));
      }
    },

    addOrder: (orderData) => {
      const { orders, customers, counters } = get();
      const invoiceNo = Math.floor(100000 + Math.random() * 900000);
      const newOrder: Order = {
        ...orderData,
        id: `ord-${invoiceNo}`,
        invoiceNumber: `INV-${invoiceNo}`,
        date: new Date().toISOString(),
        approvalFlow: {
          status: 'Pending'
        }
      };

      const updatedOrders = [newOrder, ...orders];

      // Update customer stats
      const updatedCustomers = customers.map(c => {
        if (c.name === orderData.customerName) {
          return {
            ...c,
            totalRevenue: parseFloat((c.totalRevenue + orderData.totalAmount).toFixed(2)),
            lastContactDate: new Date().toISOString()
          };
        }
        return c;
      });

      // Update counter stats
      const updatedCounters = counters.map(c => {
        if (c.id === orderData.counterId) {
          return {
            ...c,
            totalOrdersCount: c.totalOrdersCount + 1,
            totalRevenue: parseFloat((c.totalRevenue + orderData.totalAmount).toFixed(2)),
            lastVisitDate: new Date().toISOString()
          };
        }
        return c;
      });

      set({
        orders: updatedOrders,
        customers: updatedCustomers,
        counters: updatedCounters
      });

      // Push notification
      useNotificationStore.getState().addNotification({
        title: 'New Order Drafted',
        message: `Manual Order ${newOrder.invoiceNumber} ($${newOrder.totalAmount}) created for ${orderData.customerName}.`,
        category: 'Order',
        priority: 'High'
      });

      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        employees: get().employees,
        counters: updatedCounters,
        orders: updatedOrders,
        routes: get().routes,
        attendance: get().attendance,
        salaries: get().salaries,
        customers: updatedCustomers,
      }));
    },

    updateOrderStatus: (orderId, status, managerName) => {
      const { orders } = get();
      const updatedOrders = orders.map(ord => {
        if (ord.id === orderId) {
          return {
            ...ord,
            status,
            approvalFlow: {
              status: (status === 'Approved' ? 'Approved' as const : ord.approvalFlow.status),
              approvedBy: managerName || ord.approvalFlow.approvedBy,
              approvedAt: new Date().toISOString()
            }
          };
        }
        return ord;
      });

      set({ orders: updatedOrders });

      useNotificationStore.getState().addNotification({
        title: `Order Status: ${status}`,
        message: `Order status for ${orderId} has been updated to ${status}.`,
        category: 'Order',
        priority: 'Low'
      });

      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        employees: get().employees,
        counters: get().counters,
        orders: updatedOrders,
        routes: get().routes,
        attendance: get().attendance,
        salaries: get().salaries,
        customers: get().customers,
      }));
    },

    addCounter: (counterData) => {
      const { counters, customers } = get();
      const newId = `ctr-${200 + counters.length}`;
      const newCounter: Counter = {
        ...counterData,
        id: newId,
        totalOrdersCount: 0,
        totalRevenue: 0,
        monthlyPerformance: 100
      };

      const updatedCounters = [...counters, newCounter];

      // Also create a matching customer account
      const newCustomer: Customer = {
        id: `cust-${200 + customers.length}`,
        name: counterData.name,
        owner: counterData.owner,
        phone: counterData.phone,
        email: `${counterData.name.toLowerCase().replace(/[^a-z0-9]/g, '')}@example.com`,
        address: counterData.address,
        totalRevenue: 0,
        outstandingAmount: 0,
        lat: counterData.lat,
        lng: counterData.lng,
        lastContactDate: new Date().toISOString()
      };

      const updatedCustomers = [...customers, newCustomer];

      set({
        counters: updatedCounters,
        customers: updatedCustomers
      });

      useNotificationStore.getState().addNotification({
        title: 'Counter Added',
        message: `New counter ${counterData.name} registered at ${counterData.address}.`,
        category: 'System',
        priority: 'Low'
      });

      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        employees: get().employees,
        counters: updatedCounters,
        orders: get().orders,
        routes: get().routes,
        attendance: get().attendance,
        salaries: get().salaries,
        customers: updatedCustomers,
      }));
    },

    updateCounter: (id, updates) => {
      const { counters } = get();
      const updatedCounters = counters.map(c => c.id === id ? { ...c, ...updates } : c);
      set({ counters: updatedCounters });
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        ...get(),
        counters: updatedCounters
      }));
    },

    addEmployee: (empData) => {
      const { employees } = get();
      const newId = `emp-${employees.length}`;
      const newEmp: Employee = {
        ...empData,
        id: newId,
        battery: 100,
        internet: '5G',
        gpsAccuracy: 3,
        speed: 0,
        distanceToday: 0,
        workingHoursToday: 0,
        currentAddress: 'Registered, pending check-in',
        lat: 37.7749 + (Math.random() - 0.5) * 0.01,
        lng: -122.4194 + (Math.random() - 0.5) * 0.01,
      };

      const updatedEmployees = [...employees, newEmp];
      set({ employees: updatedEmployees });

      useNotificationStore.getState().addNotification({
        title: 'Employee Onboarded',
        message: `New representative ${empData.name} (${empData.employeeId}) has been registered in the system.`,
        category: 'System',
        priority: 'Medium'
      });

      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        employees: updatedEmployees,
        counters: get().counters,
        orders: get().orders,
        routes: get().routes,
        attendance: get().attendance,
        salaries: get().salaries,
        customers: get().customers,
      }));
    },

    updateEmployee: (id, updates) => {
      const { employees } = get();
      const updatedEmployees = employees.map(e => e.id === id ? { ...e, ...updates } : e);
      set({ employees: updatedEmployees });
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        ...get(),
        employees: updatedEmployees
      }));
    },

    assignRoute: (employeeId, routeId) => {
      const { employees, routes } = get();
      const updatedEmployees = employees.map(emp => {
        if (emp.id === employeeId) {
          return { ...emp, routeId };
        }
        return emp;
      });

      // Update route assignments
      const updatedRoutes = routes.map(r => {
        if (r.id === routeId) {
          return { ...r, employeeId };
        }
        // If this route was previously assigned to this employee, remove it
        if (r.employeeId === employeeId && r.id !== routeId) {
          return { ...r, employeeId: '' };
        }
        return r;
      });

      set({
        employees: updatedEmployees,
        routes: updatedRoutes
      });

      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        employees: updatedEmployees,
        counters: get().counters,
        orders: get().orders,
        routes: updatedRoutes,
        attendance: get().attendance,
        salaries: get().salaries,
        customers: get().customers,
      }));
    },

    updateSettings: (settingsUpdates) => {
      set((state) => ({
        systemSettings: {
          ...state.systemSettings,
          ...settingsUpdates
        }
      }));
    },

    processSalaryPayment: (salaryId) => {
      const { salaries } = get();
      const updatedSalaries = salaries.map(sal => 
        sal.id === salaryId ? { ...sal, payStatus: 'Paid' as const } : sal
      );

      set({ salaries: updatedSalaries });

      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        employees: get().employees,
        counters: get().counters,
        orders: get().orders,
        routes: get().routes,
        attendance: get().attendance,
        salaries: updatedSalaries,
        customers: get().customers,
      }));

      useNotificationStore.getState().addNotification({
        title: 'Payroll Approved',
        message: `Salary slip ${salaryId} marked as PAID. Approved for bank transfer.`,
        category: 'System',
        priority: 'High'
      });
    },

    executiveLogin: (repId) => {
      set({ executiveRepId: repId });
      triggerStoreSave();
    },

    executiveLogout: () => {
      set({
        executiveRepId: null,
        isDayStarted: false,
        dayStartTime: null,
        activeCheckInCounterId: null
      });
      triggerStoreSave();
    },

    isAdminLoggedIn: false,
    adminLogin: () => {
      set({ isAdminLoggedIn: true });
      triggerStoreSave();
    },
    adminLogout: () => {
      set({ isAdminLoggedIn: false });
      triggerStoreSave();
    },
    registeredAdmin: null,
    registerAdmin: (name, email, password) => {
      set({ registeredAdmin: { name, email, password } });
      triggerStoreSave();
    },

    startDay: (battery, address) => {
      const { executiveRepId, attendance } = get();
      if (!executiveRepId) return;

      const todayStr = new Date().toISOString().split('T')[0];
      const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      const existing = attendance.find(a => a.employeeId === executiveRepId && a.date === todayStr);
      let updatedAttendance = [...attendance];
      if (!existing) {
        updatedAttendance.push({
          id: `att-${Date.now()}`,
          employeeId: executiveRepId,
          date: todayStr,
          checkInTime: nowStr,
          checkOutTime: '',
          status: 'Present',
          gpsVerified: true,
          photoVerified: true,
          workingHours: 0
        });
      }

      set({
        isDayStarted: true,
        dayStartTime: nowStr,
        attendance: updatedAttendance
      });

      const updatedEmployees = get().employees.map(emp => 
        emp.id === executiveRepId 
          ? { ...emp, currentStatus: 'Online' as const, battery, currentAddress: address }
          : emp
      );
      set({ employees: updatedEmployees });

      useNotificationStore.getState().addNotification({
        title: 'Workday Started',
        message: `Representative ${executiveRepId} checked in at ${address}.`,
        category: 'GPS',
        priority: 'Medium'
      });

      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        employees: updatedEmployees,
        counters: get().counters,
        orders: get().orders,
        routes: get().routes,
        attendance: updatedAttendance,
        salaries: get().salaries,
        customers: get().customers,
      }));
    },

    endDay: () => {
      const { executiveRepId, attendance, isDayStarted } = get();
      if (!executiveRepId || !isDayStarted) return;

      const todayStr = new Date().toISOString().split('T')[0];
      const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      const updatedAttendance = attendance.map(a => 
        (a.employeeId === executiveRepId && a.date === todayStr)
          ? { ...a, checkOutTime: nowStr }
          : a
      );

      const updatedEmployees = get().employees.map(emp => 
        emp.id === executiveRepId 
          ? { ...emp, currentStatus: 'Offline' as const }
          : emp
      );

      set({
        isDayStarted: false,
        dayStartTime: null,
        activeCheckInCounterId: null,
        attendance: updatedAttendance,
        employees: updatedEmployees
      });

      useNotificationStore.getState().addNotification({
        title: 'Workday Ended',
        message: `Representative ${executiveRepId} checked out.`,
        category: 'GPS',
        priority: 'Medium'
      });

      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        employees: updatedEmployees,
        counters: get().counters,
        orders: get().orders,
        routes: get().routes,
        attendance: updatedAttendance,
        salaries: get().salaries,
        customers: get().customers,
      }));
    },

    checkInCounter: (counterId, photo, entryTime) => {
      const { executiveRepId, counters } = get();
      if (!executiveRepId) return false;

      const todayStr = new Date().toISOString().split('T')[0];
      const updatedCounters = counters.map(c => 
        c.id === counterId 
          ? { ...c, lastVisitDate: todayStr, lastVisitedBy: executiveRepId }
          : c
      );

      set({
        activeCheckInCounterId: counterId,
        activeVisit: { counterId, photo, entryTime },
        counters: updatedCounters
      });

      const updatedEmployees = get().employees.map(emp => 
        emp.id === executiveRepId 
          ? { ...emp, currentStatus: 'Visiting' as const }
          : emp
      );
      set({ employees: updatedEmployees });

      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        employees: updatedEmployees,
        counters: updatedCounters,
        orders: get().orders,
        routes: get().routes,
        attendance: get().attendance,
        salaries: get().salaries,
        customers: get().customers,
      }));

      return true;
    },

    submitExecutiveOrder: (orderItems, discount, remarks, paymentTerms) => {
      const { executiveRepId, activeCheckInCounterId, activeVisit, offlineMode, offlineQueue, counters, customers } = get();
      if (!executiveRepId) return;

      const totalVal = orderItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
      const discountedVal = Math.round(totalVal * (1 - discount / 100) * 100) / 100;

      const exitTimeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      const orderData = {
        id: `ord-${Date.now()}`,
        employeeId: executiveRepId,
        counterId: activeCheckInCounterId || 'manual',
        customerName: activeCheckInCounterId 
          ? (counters.find(c => c.id === activeCheckInCounterId)?.name || 'Retail Outlet')
          : 'Manual Store',
        items: orderItems,
        totalAmount: discountedVal,
        status: 'Pending' as const,
        notes: remarks,
        date: new Date().toISOString().split('T')[0],
        invoiceNumber: `INV-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        approvalFlow: { 
          status: 'Approved' as const, 
          approvedBy: 'Representative', 
          approvedAt: new Date().toISOString() 
        },
        checkInPhoto: activeVisit?.photo,
        entryTime: activeVisit?.entryTime,
        exitTime: exitTimeStr,
        paymentTerms: paymentTerms || '15 Days Credit',
        deliveryDate: 'Awaiting Admin'
      };

      if (offlineMode) {
        set({
          offlineQueue: [...offlineQueue, { type: 'ORDER', data: orderData }],
          activeVisit: null
        });
        toast.success('Order saved offline (queued for sync).');
        return;
      }

      const updatedOrders = [orderData, ...get().orders];

      const counterObj = counters.find(c => c.id === activeCheckInCounterId);
      let updatedCustomers = [...customers];
      if (counterObj) {
        updatedCustomers = customers.map(cust => 
          cust.name === counterObj.owner 
            ? { ...cust, outstandingAmount: cust.outstandingAmount + discountedVal }
            : cust
        );
      }

      const updatedCounters = counters.map(c => 
        c.id === activeCheckInCounterId 
          ? { ...c, totalOrdersCount: c.totalOrdersCount + 1, totalRevenue: c.totalRevenue + discountedVal }
          : c
      );

      const updatedEmployees = get().employees.map(emp => 
        emp.id === executiveRepId 
          ? { ...emp, currentStatus: 'Online' as const }
          : emp
      );

      set({
        orders: updatedOrders,
        customers: updatedCustomers,
        counters: updatedCounters,
        employees: updatedEmployees,
        activeCheckInCounterId: null,
        activeVisit: null
      });

      useNotificationStore.getState().addNotification({
        title: 'New Order Placed',
        message: `Order of ${orderData.invoiceNumber} submitted for approval ($${discountedVal}).`,
        category: 'Order',
        priority: 'High'
      });

      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        employees: updatedEmployees,
        counters: updatedCounters,
        orders: updatedOrders,
        routes: get().routes,
        attendance: get().attendance,
        salaries: get().salaries,
        customers: updatedCustomers,
      }));
    },

    logNoOrder: (counterId, reason, remarks) => {
      const { executiveRepId, offlineMode, offlineQueue } = get();
      if (!executiveRepId) return;

      const noOrderData = {
        id: `no-ord-${Date.now()}`,
        employeeId: executiveRepId,
        counterId,
        date: new Date().toISOString().split('T')[0],
        reason,
        remarks,
        gpsVerified: true
      };

      if (offlineMode) {
        set({
          offlineQueue: [...offlineQueue, { type: 'NO_ORDER', data: noOrderData }],
          activeVisit: null
        });
        toast.success('No-order log saved offline (queued).');
        return;
      }

      useNotificationStore.getState().addNotification({
        title: 'No Order Logged',
        message: `Visit marked as No-Order at counter ${counterId}. Reason: ${reason}.`,
        category: 'System',
        priority: 'Low'
      });

      const updatedEmployees = get().employees.map(emp => 
        emp.id === executiveRepId 
          ? { ...emp, currentStatus: 'Online' as const }
          : emp
      );

      set({
        activeCheckInCounterId: null,
        activeVisit: null,
        employees: updatedEmployees
      });

      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        employees: updatedEmployees,
        counters: get().counters,
        orders: get().orders,
        routes: get().routes,
        attendance: get().attendance,
        salaries: get().salaries,
        customers: get().customers,
      }));
    },

    toggleOfflineMode: () => {
      const { offlineMode } = get();
      set({ offlineMode: !offlineMode });
      if (!offlineMode) {
        toast.error('Switched to OFFLINE mode.');
      } else {
        toast.success('Switched to ONLINE mode.');
        get().syncOfflineData();
      }
    },

    syncOfflineData: () => {
      const { offlineQueue, orders, counters, customers, executiveRepId } = get();
      if (offlineQueue.length === 0) return;

      let updatedOrders = [...orders];
      let updatedCustomers = [...customers];
      let updatedCounters = [...counters];

      offlineQueue.forEach(item => {
        if (item.type === 'ORDER') {
          const orderData = item.data;
          updatedOrders.unshift(orderData);

          const counterObj = counters.find(c => c.id === orderData.counterId);
          if (counterObj) {
            updatedCustomers = updatedCustomers.map(cust => 
              cust.name === counterObj.owner 
                ? { ...cust, outstandingAmount: cust.outstandingAmount + orderData.totalAmount }
                : cust
            );
            updatedCounters = updatedCounters.map(c => 
              c.id === orderData.counterId 
                ? { ...c, totalOrdersCount: c.totalOrdersCount + 1, totalRevenue: c.totalRevenue + orderData.totalAmount }
                : c
            );
          }
        }
      });

      const updatedEmployees = get().employees.map(emp => 
        emp.id === executiveRepId 
          ? { ...emp, currentStatus: 'Online' as const }
          : emp
      );

      set({
        orders: updatedOrders,
        customers: updatedCustomers,
        counters: updatedCounters,
        employees: updatedEmployees,
        offlineQueue: [],
        activeCheckInCounterId: null
      });

      toast.success(`Successfully synchronized ${offlineQueue.length} offline records!`);

      useNotificationStore.getState().addNotification({
        title: 'Offline Data Synced',
        message: `Successfully synchronized ${offlineQueue.length} offline events.`,
        category: 'System',
        priority: 'Medium'
      });

      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        employees: updatedEmployees,
        counters: updatedCounters,
        orders: updatedOrders,
        routes: get().routes,
        attendance: get().attendance,
        salaries: get().salaries,
        customers: updatedCustomers,
      }));
    }
  };
});

// Helper to manually trigger store persistence for actions that don't do it themselves
export const triggerStoreSave = () => {
  if (typeof window === 'undefined') return;
  const state = useSalesStore.getState();
  localStorage.setItem(STORAGE_KEY, JSON.stringify({
    employees: state.employees,
    counters: state.counters,
    orders: state.orders,
    routes: state.routes,
    attendance: state.attendance,
    salaries: state.salaries,
    customers: state.customers,
  }));
};

// Monkey-patch localStorage.setItem to automatically merge session keys
if (typeof window !== 'undefined') {
  const originalSetItem = localStorage.setItem.bind(localStorage);
  localStorage.setItem = (key, value) => {
    if (key === STORAGE_KEY) {
      try {
        const parsed = JSON.parse(value);
        const state = useSalesStore.getState();
        const merged = {
          ...parsed,
          executiveRepId: state.executiveRepId,
          isAdminLoggedIn: state.isAdminLoggedIn,
          isDayStarted: state.isDayStarted,
          dayStartTime: state.dayStartTime,
          activeCheckInCounterId: state.activeCheckInCounterId,
          offlineMode: state.offlineMode,
          offlineQueue: state.offlineQueue,
          registeredAdmin: state.registeredAdmin,
        };
        originalSetItem(key, JSON.stringify(merged));
        return;
      } catch (e) {
        console.error("Error in localStorage interceptor:", e);
      }
    }
    originalSetItem(key, value);
  };
}

