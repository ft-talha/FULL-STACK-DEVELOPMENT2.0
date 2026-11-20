import { hashSync } from 'bcryptjs';
import { writeFileSync } from 'node:fs';

const data = {
  users: [
    {
      id: 1,
      fullName: 'FixFlow Dispatcher',
      email: 'dispatcher@fixflow.com',
      passwordHash: hashSync(process.env.SEED_DISPATCHER_PASSWORD || 'Dispatch123', 10),
      role: 'DISPATCHER',
      supportedCategoryIds: []
    },
    {
      id: 2,
      fullName: 'FixFlow Technician',
      email: 'technician@fixflow.com',
      passwordHash: hashSync(process.env.SEED_TECHNICIAN_PASSWORD || 'Tech123456', 10),
      role: 'TECHNICIAN',
      supportedCategoryIds: [1, 2, 3, 4]
    }
  ],
  categories: [
    { id: 1, name: 'Electrical', description: 'Electrical maintenance', active: true },
    { id: 2, name: 'Plumbing', description: 'Plumbing maintenance', active: true },
    { id: 3, name: 'IT Support', description: 'Computer and network support', active: true },
    { id: 4, name: 'Furniture', description: 'Furniture maintenance', active: true }
  ]
};

writeFileSync('seed-data.json', JSON.stringify(data, null, 2));
console.log('FixFlow seed data created successfully');
