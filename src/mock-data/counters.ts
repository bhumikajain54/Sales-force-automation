export interface CounterTemplate {
  name: string;
  category: string;
  address: string;
}

export const COUNTERS_TEMPLATE: CounterTemplate[] = [
  // Supermarkets
  { name: 'Reliance Smart Supermarket', category: 'Supermarket', address: 'Connaught Place, New Delhi, Delhi' },
  { name: 'More Hypermart Karol Bagh', category: 'Supermarket', address: 'Karol Bagh, New Delhi, Delhi' },
  { name: 'Big Bazaar Saket', category: 'Supermarket', address: 'Saket District Centre, New Delhi, Delhi' },
  { name: 'Spencer\'s Retail Lajpat', category: 'Supermarket', address: 'Lajpat Nagar, New Delhi, Delhi' },
  { name: 'D-Mart Rohini Sector 10', category: 'Supermarket', address: 'Rohini, New Delhi, Delhi' },
  { name: 'Metro Cash & Carry Okhla', category: 'Supermarket', address: 'Okhla Phase 3, New Delhi, Delhi' },
  
  // Groceries
  { name: 'Sharma Ji Kirana Store', category: 'Grocery', address: 'Chandni Chowk, New Delhi, Delhi' },
  { name: 'Gupta Grocery Mart Rohini', category: 'Grocery', address: 'Rohini Sector 8, New Delhi, Delhi' },
  { name: 'Pooja Provision Store Vasant', category: 'Grocery', address: 'Vasant Kunj, New Delhi, Delhi' },
  { name: 'Verma General Store GK', category: 'Grocery', address: 'Greater Kailash, New Delhi, Delhi' },
  { name: 'Krishna Dairy & Groceries', category: 'Grocery', address: 'Mayur Vihar, New Delhi, Delhi' },
  { name: 'Bharat Supermart Rajouri', category: 'Grocery', address: 'Rajouri Garden, New Delhi, Delhi' },
  { name: 'Aashirwad Traders Dwarka', category: 'Grocery', address: 'Dwarka Sector 12, New Delhi, Delhi' },
  { name: 'Janta Corner Kirana', category: 'Grocery', address: 'Janakpuri, New Delhi, Delhi' },
  
  // Pharmacies
  { name: 'Apollo Pharmacy Connaught', category: 'Pharmacy', address: 'Connaught Place, New Delhi, Delhi' },
  { name: 'MedPlus Chemist Vasant Kunj', category: 'Pharmacy', address: 'Vasant Kunj, New Delhi, Delhi' },
  { name: 'Fortis Healthworld Saket', category: 'Pharmacy', address: 'Saket, New Delhi, Delhi' },
  { name: 'Dharam Medical Karol Bagh', category: 'Pharmacy', address: 'Karol Bagh, New Delhi, Delhi' },
  { name: 'Karan Chemist Defence Col', category: 'Pharmacy', address: 'Defence Colony, New Delhi, Delhi' },
  { name: 'New Delhi Medicos AIIMS', category: 'Pharmacy', address: 'AIIMS Metro Station, New Delhi, Delhi' },
  
  // Wholesalers
  { name: 'Taj Wholesale Sadar Bazar', category: 'Wholesale', address: 'Sadar Bazar, New Delhi, Delhi' },
  { name: 'Khari Baoli Spice Outlet', category: 'Wholesale', address: 'Khari Baoli, Chandni Chowk, New Delhi, Delhi' },
  { name: 'Delhi Kirana Cash & Carry', category: 'Wholesale', address: 'Kirti Nagar, New Delhi, Delhi' },
  { name: 'National Food Dist Okhla', category: 'Wholesale', address: 'Okhla Industrial Area, New Delhi, Delhi' },
  { name: 'Bharat Foods Bulk Noida', category: 'Wholesale', address: 'Noida Sector 63, Delhi NCR' }
];

export const INDIAN_OWNERS = [
  'Rajesh Gupta', 'Harish Patel', 'Sunil Mehta', 'Vijay Kumar', 'Anil Ambani', 
  'Mukesh Kumar', 'Kishore Biyani', 'Gautam Adani', 'Azim Premji', 'Shiv Nadar', 
  'Lakshmi Mittal', 'Dilip Shanghvi', 'Uday Kotak', 'Radhakishan Damani', 'Kumar Mangalam Birla', 
  'Cyrus Poonawalla', 'Savitri Jindal', 'Benu Gopal Bangur', 'Karsanbhai Patel', 'Pankaj Patel'
];
