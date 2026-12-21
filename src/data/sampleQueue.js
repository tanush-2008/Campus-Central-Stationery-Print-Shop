// Sample constants and initial queue entries for the starter project.

export const SHOP_INFO = {
  name: 'Campus Central Stationery & Print Shop',
  location: 'Ground Floor, Student Activity Center',
  hours: 'Mon - Sat, 8:30 AM - 6:00 PM',
};

export const DEFAULT_AVG_SERVICE_MINUTES = 3;

export const SERVICE_CATEGORIES = [
  'Photocopy',
  'Printing',
  'Binding',
  'Stationery Purchase',
  'Other',
];

export const QUEUE_STATUSES = {
  WAITING: 'Waiting',
  SERVING: 'Currently Serving',
  COMPLETED: 'Completed',
};

export const YEAR_OPTIONS = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year',
  'Postgraduate',
];

// At least 8 sample queue entries across Waiting, Currently Serving, and Completed statuses.
export const sampleQueue = [
  {
    id: 'tok-101',
    tokenNumber: 'ST-001',
    studentName: 'Aarav Sharma',
    studentId: 'CS2023014',
    department: 'Computer Science',
    yearOfStudy: '2nd Year',
    serviceType: 'Photocopy',
    description: '40 pages of operating systems notes',
    status: QUEUE_STATUSES.COMPLETED,
    createdAt: '2026-03-10T09:05:00.000Z',
  },
  {
    id: 'tok-102',
    tokenNumber: 'ST-002',
    studentName: 'Priya Nair',
    studentId: 'EC2022089',
    department: 'Electronics',
    yearOfStudy: '3rd Year',
    serviceType: 'Printing',
    description: 'Color print of lab circuit diagrams',
    status: QUEUE_STATUSES.COMPLETED,
    createdAt: '2026-03-10T09:12:00.000Z',
  },
  {
    id: 'tok-103',
    tokenNumber: 'ST-003',
    studentName: 'Rohan Verma',
    studentId: 'ME2021045',
    department: 'Mechanical Engineering',
    yearOfStudy: '4th Year',
    serviceType: 'Binding',
    description: 'Spiral binding for final year project report',
    status: QUEUE_STATUSES.SERVING,
    createdAt: '2026-03-10T09:20:00.000Z',
  },
  {
    id: 'tok-104',
    tokenNumber: 'ST-004',
    studentName: 'Sneha Kulkarni',
    studentId: 'IT2024022',
    department: 'Information Technology',
    yearOfStudy: '1st Year',
    serviceType: 'Stationery Purchase',
    description: '2 ruled notebooks and graph sheets',
    status: QUEUE_STATUSES.WAITING,
    createdAt: '2026-03-10T09:26:00.000Z',
  },
  {
    id: 'tok-105',
    tokenNumber: 'ST-005',
    studentName: 'Karthik Reddy',
    studentId: 'CE2023061',
    department: 'Civil Engineering',
    yearOfStudy: '2nd Year',
    serviceType: 'Printing',
    description: 'AutoCAD assignment sheets (A3)',
    status: QUEUE_STATUSES.WAITING,
    createdAt: '2026-03-10T09:31:00.000Z',
  },
  {
    id: 'tok-106',
    tokenNumber: 'ST-006',
    studentName: 'Ananya Iyer',
    studentId: 'BT2022019',
    department: 'Biotechnology',
    yearOfStudy: '3rd Year',
    serviceType: 'Photocopy',
    description: 'Double-sided lab manual copies',
    status: QUEUE_STATUSES.WAITING,
    createdAt: '2026-03-10T09:35:00.000Z',
  },
  {
    id: 'tok-107',
    tokenNumber: 'ST-007',
    studentName: 'Vikram Joshi',
    studentId: 'EE2024037',
    department: 'Electrical Engineering',
    yearOfStudy: '1st Year',
    serviceType: 'Stationery Purchase',
    description: 'Engineering drawing kit and pencils',
    status: QUEUE_STATUSES.WAITING,
    createdAt: '2026-03-10T09:42:00.000Z',
  },
  {
    id: 'tok-108',
    tokenNumber: 'ST-008',
    studentName: 'Meera Deshmukh',
    studentId: 'CS2021077',
    department: 'Computer Science',
    yearOfStudy: '4th Year',
    serviceType: 'Binding',
    description: 'Hardbound thesis cover and lamination',
    status: QUEUE_STATUSES.WAITING,
    createdAt: '2026-03-10T09:48:00.000Z',
  },
  {
    id: 'tok-109',
    tokenNumber: 'ST-009',
    studentName: 'Aditya Menon',
    studentId: 'MBA2025011',
    department: 'Management Studies',
    yearOfStudy: 'Postgraduate',
    serviceType: 'Other',
    description: 'ID card holder and folder pouch',
    status: QUEUE_STATUSES.WAITING,
    createdAt: '2026-03-10T09:53:00.000Z',
  },
];
