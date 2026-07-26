import type { Employee, Counter, Order, Route, Attendance, Customer, Salary, NotificationItem, OrderItem, AttendanceStatus } from '../types';
import { PRODUCTS_LIST } from './products';
import { MANAGERS, DESIGNATIONS, EMPLOYEES_TEMPLATE } from './employees';
import { COUNTERS_TEMPLATE, INDIAN_OWNERS } from './counters';
import { generatePreloadedNotifications } from './notifications';

export const ADMIN_CREDENTIALS = {
  email: 'admin@bharatsales.com',
  password: 'admin123',
  otpCode: '1234'
};

// New Delhi center coordinates: 28.6139, 77.2090
const MAP_CENTER = { lat: 28.6139, lng: 77.2090 };

const generateCoords = (idx: number, total: number) => {
  const angle = (idx / total) * 2 * Math.PI;
  const radius = 0.015 + (idx % 3) * 0.012; // disperse in circles
  return {
    lat: MAP_CENTER.lat + Math.sin(angle) * radius,
    lng: MAP_CENTER.lng + Math.cos(angle) * radius
  };
};

export { PRODUCTS_LIST } from './products';

export const generateMockDataset = () => {
  // 1. Generate Customers & Counters
  const counters: Counter[] = [];
  const customers: Customer[] = [];

  COUNTERS_TEMPLATE.forEach((c, idx) => {
    const coords = generateCoords(idx, COUNTERS_TEMPLATE.length);
    const counterId = `ctr-${100 + idx}`;
    const ownerName = INDIAN_OWNERS[idx % INDIAN_OWNERS.length];
    
    counters.push({
      id: counterId,
      name: c.name,
      owner: ownerName,
      phone: `+91 98765 ${10000 + idx}`,
      address: c.address,
      category: c.category as any,
      assignedEmployeeId: '', // Filled later
      lat: coords.lat,
      lng: coords.lng,
      monthlyPerformance: Math.floor(Math.random() * 40) + 60, // 60-100%
      totalOrdersCount: Math.floor(Math.random() * 20) + 5,
      totalRevenue: Math.floor(Math.random() * 120000) + 30000
    });

    customers.push({
      id: `cust-${100 + idx}`,
      name: c.name,
      owner: ownerName,
      phone: `+91 98765 ${10000 + idx}`,
      email: `${c.name.toLowerCase().replace(/[^a-z0-9]/g, '')}@example.com`,
      address: c.address,
      totalRevenue: counters[idx].totalRevenue,
      outstandingAmount: idx % 3 === 0 ? Math.floor(Math.random() * 15000) + 2000 : 0,
      lat: coords.lat,
      lng: coords.lng,
      lastContactDate: new Date(Date.now() - (idx % 5) * 24 * 60 * 60 * 1000).toISOString()
    });
  });

  // 2. Generate Employees
  const employees: Employee[] = EMPLOYEES_TEMPLATE.map((emp, idx) => {
    const empId = `EMP${1000 + idx}`;
    const designation = DESIGNATIONS[idx % DESIGNATIONS.length];
    const manager = MANAGERS[idx % MANAGERS.length];
    const statusVal: Employee['currentStatus'] = idx % 5 === 0 ? 'Offline' : idx % 6 === 0 ? 'Idle' : 'Online';

    // Distribute counters evenly to employees (each employee gets 3-4 counters)
    const startIdx = (idx * 3) % counters.length;
    const assignedCtrsList = [
      counters[startIdx].id,
      counters[(startIdx + 1) % counters.length].id,
      counters[(startIdx + 2) % counters.length].id
    ];
    if (idx % 2 === 0) {
      assignedCtrsList.push(counters[(startIdx + 3) % counters.length].id);
    }

    const startCoords = generateCoords(idx, EMPLOYEES_TEMPLATE.length);

    return {
      id: `emp-${idx}`,
      name: emp.name,
      photo: emp.avatar,
      employeeId: empId,
      designation,
      phone: `+91 98765 ${20000 + idx}`,
      email: `${emp.name.split(' ')[0].toLowerCase()}@bharatsales.com`,
      currentStatus: statusVal,
      battery: statusVal === 'Offline' ? 0 : Math.floor(Math.random() * 60) + 40,
      internet: statusVal === 'Offline' ? 'Disconnected' : (idx % 4 === 0 ? '5G' : '4G'),
      gpsAccuracy: statusVal === 'Offline' ? 0 : Math.floor(Math.random() * 8) + 2, // 2-10 meters
      speed: statusVal === 'Online' ? Math.floor(Math.random() * 30) + 10 : 0,
      distanceToday: statusVal === 'Offline' ? 0 : parseFloat((Math.random() * 8 + 2).toFixed(1)),
      workingHoursToday: statusVal === 'Offline' ? 0 : parseFloat((Math.random() * 4 + 2).toFixed(1)),
      currentAddress: 'Moving on route',
      lat: startCoords.lat,
      lng: startCoords.lng,
      routeId: `rt-${idx}`,
      manager,
      assignedCounters: assignedCtrsList
    };
  });

  // Assign employee IDs back to counters
  employees.forEach(emp => {
    emp.assignedCounters.forEach(cId => {
      const ctr = counters.find(c => c.id === cId);
      if (ctr) ctr.assignedEmployeeId = emp.id;
    });
  });

  // 3. Generate Routes for each employee
  const routes: Route[] = employees.map((emp) => {
    const ctrCoords = emp.assignedCounters.map(cId => {
      const ctr = counters.find(c => c.id === cId);
      return ctr ? [ctr.lat, ctr.lng] as [number, number] : null;
    }).filter(Boolean) as [number, number][];

    const pathPoints: [number, number][] = [[emp.lat, emp.lng], ...ctrCoords];
    
    let distance = 0;
    for (let i = 0; i < pathPoints.length - 1; i++) {
      const [la1, lo1] = pathPoints[i];
      const [la2, lo2] = pathPoints[i + 1];
      distance += Math.sqrt(Math.pow(la2 - la1, 2) + Math.pow(lo2 - lo1, 2)) * 111.32; // rough km translation
    }

    return {
      id: emp.routeId,
      name: `${emp.name} Daily Route`,
      employeeId: emp.id,
      counterIds: emp.assignedCounters,
      pathPoints,
      distanceKm: parseFloat(distance.toFixed(1)),
      durationMins: Math.round(distance * 3) // ~3 mins per km
    };
  });

  // 4. Generate Order History (past 15 days)
  const orders: Order[] = [];
  let invoiceCounter = 84000;
  
  for (let d = 15; d >= 1; d--) {
    const orderDate = new Date();
    orderDate.setDate(orderDate.getDate() - d);
    
    employees.forEach((emp, empIdx) => {
      if (Math.random() > 0.5) {
        const assignedCtr = emp.assignedCounters[empIdx % emp.assignedCounters.length];
        const counter = counters.find(c => c.id === assignedCtr);
        if (!counter) return;

        const items: OrderItem[] = [];
        const itemsCount = Math.floor(Math.random() * 3) + 1;
        let total = 0;

        for (let i = 0; i < itemsCount; i++) {
          const prod = PRODUCTS_LIST[Math.floor(Math.random() * PRODUCTS_LIST.length)];
          const qty = Math.floor(Math.random() * 10) + 1;
          items.push({
            id: `item-${invoiceCounter}-${i}`,
            productName: prod.name,
            quantity: qty,
            price: prod.price
          });
          total += qty * prod.price;
        }

        invoiceCounter++;
        orders.push({
          id: `ord-${invoiceCounter}`,
          invoiceNumber: `INV-${invoiceCounter}`,
          customerName: counter.name,
          counterId: counter.id,
          employeeId: emp.id,
          items,
          totalAmount: parseFloat(total.toFixed(2)),
          status: 'Delivered',
          date: orderDate.toISOString(),
          notes: 'Customer requested quick delivery.',
          approvalFlow: {
            status: 'Approved',
            approvedBy: 'Rajesh Patel (VP Sales)',
            approvedAt: new Date(orderDate.getTime() + 2 * 60 * 60 * 1000).toISOString()
          }
        });
      }
    });
  }

  // 5. Generate Attendance Records (past 15 days)
  const attendance: Attendance[] = [];
  let attCounter = 0;
  for (let d = 15; d >= 0; d--) {
    const attDate = new Date();
    attDate.setDate(attDate.getDate() - d);
    const dateStr = attDate.toISOString().split('T')[0];

    employees.forEach(emp => {
      let status: AttendanceStatus = 'Present';
      let checkInTime = '08:45';
      let checkOutTime = '17:15';
      let workingHours = 8.5;

      const randomVal = Math.random();
      if (randomVal > 0.95) {
        status = 'Absent';
        checkInTime = '';
        checkOutTime = '';
        workingHours = 0;
      } else if (randomVal > 0.90) {
        status = 'Late';
        checkInTime = '09:25';
        checkOutTime = '17:15';
        workingHours = 7.8;
      } else if (randomVal > 0.85) {
        status = 'Early Exit';
        checkInTime = '08:45';
        checkOutTime = '15:30';
        workingHours = 6.75;
      } else if (randomVal > 0.83) {
        status = 'Leave';
        checkInTime = '';
        checkOutTime = '';
        workingHours = 0;
      }

      if (d === 0) {
        if (emp.currentStatus === 'Offline') {
          return;
        }
      }

      attendance.push({
        id: `att-${attCounter++}`,
        employeeId: emp.id,
        date: dateStr,
        checkInTime: checkInTime || undefined,
        checkOutTime: (d > 0 && checkOutTime) ? checkOutTime : undefined,
        status,
        gpsVerified: status !== 'Absent' && status !== 'Leave',
        photoVerified: status !== 'Absent' && status !== 'Leave',
        checkInPhoto: (status !== 'Absent' && status !== 'Leave') ? emp.photo : undefined,
        workingHours
      });
    });
  }

  // 6. Generate Salary Slips (June 2026) - Themed in Indian Rupees (₹25,000 - ₹35,000)
  const salaries: Salary[] = employees.map((emp, idx) => {
    const presentDays = attendance.filter(a => a.employeeId === emp.id && a.status === 'Present').length;
    const baseSalary = 25000 + (idx % 3) * 5000;
    const bonus = 1000 * presentDays + (idx % 2 === 0 ? 3000 : 0);
    const penalty = attendance.filter(a => a.employeeId === emp.id && (a.status === 'Absent' || a.status === 'Late')).length * 500;

    return {
      id: `sal-${100 + idx}`,
      employeeId: emp.id,
      month: '2026-06',
      baseSalary,
      travelAllowance: parseFloat((emp.distanceToday * 20 * 10).toFixed(2)) + 1200, // ₹10 per km
      bonus,
      penalty,
      payStatus: idx % 5 === 0 ? 'Pending' : 'Paid'
    };
  });

  // 7. Generate Preloaded Notifications
  const notifications: NotificationItem[] = generatePreloadedNotifications();

  return {
    employees,
    counters,
    customers,
    orders,
    routes,
    attendance,
    salaries,
    notifications
  };
};
