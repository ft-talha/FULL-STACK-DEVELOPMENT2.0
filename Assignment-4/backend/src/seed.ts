import { hashSync } from 'bcryptjs';
import { writeFileSync } from 'node:fs';

export const seedData = {
  users: [
    { id: 1, fullName: 'Tariq Mehmood (Dispatcher)', email: 'dispatcher@fixflow.com', passwordHash: hashSync(process.env.SEED_DISPATCHER_PASSWORD || 'Dispatch123', 10), role: 'DISPATCHER', supportedCategoryIds: [] },
    { id: 2, fullName: 'Usman Tariq', email: 'usman.tariq@fixflow.com', passwordHash: hashSync(process.env.SEED_TECHNICIAN_PASSWORD || 'Tech123456', 10), role: 'TECHNICIAN', supportedCategoryIds: [1] },
    { id: 3, fullName: 'Ayesha Siddiqui', email: 'requester1@fixflow.com', passwordHash: hashSync('Request123', 10), role: 'REQUESTER', supportedCategoryIds: [] },
    { id: 4, fullName: 'Hassan Ali', email: 'requester2@fixflow.com', passwordHash: hashSync('Request123', 10), role: 'REQUESTER', supportedCategoryIds: [] },
    { id: 5, fullName: 'Bilal Ahmed', email: 'bilal.ahmed@fixflow.com', passwordHash: hashSync('Tech123456', 10), role: 'TECHNICIAN', supportedCategoryIds: [2] },
    { id: 6, fullName: 'Hamza Khalid', email: 'hamza.khalid@fixflow.com', passwordHash: hashSync('Tech123456', 10), role: 'TECHNICIAN', supportedCategoryIds: [3] },
    { id: 7, fullName: 'Zainab Raza', email: 'zainab.raza@fixflow.com', passwordHash: hashSync('Tech123456', 10), role: 'TECHNICIAN', supportedCategoryIds: [4] }
  ],
  categories: [
    { id: 1, name: 'Electrical', description: 'Electrical wiring, lights, and power faults', active: true },
    { id: 2, name: 'Plumbing', description: 'Water supply, pipes, and drainage maintenance', active: true },
    { id: 3, name: 'IT Support', description: 'Projectors, computers, and campus network support', active: true },
    { id: 4, name: 'Furniture', description: 'Classroom desks, chairs, doors, and fixtures', active: true }
  ],
  requests: [
    {
      id: 1,
      title: 'Projector not working',
      description: 'The projector is not displaying anything in the classroom.',
      categoryId: 3,
      building: 'Jinnah Block',
      room: '101',
      priority: 'HIGH',
      status: 'OPEN',
      requesterId: 3,
      assignedTechnicianId: null,
      createdAt: '2026-11-22T12:53:57.533Z',
      updatedAt: '2026-11-22T12:53:57.533Z'
    },
    {
      id: 2,
      title: 'Water leakage problem',
      description: 'Water is leaking from the classroom ceiling near the window.',
      categoryId: 2,
      building: 'Iqbal Block',
      room: '202',
      priority: 'MEDIUM',
      status: 'OPEN',
      requesterId: 4,
      assignedTechnicianId: null,
      createdAt: '2026-11-22T12:53:57.533Z',
      updatedAt: '2026-11-22T12:53:57.533Z'
    },
    {
      id: 3,
      title: 'Electrical fault',
      description: 'The classroom lights are flickering and tripping the breaker.',
      categoryId: 1,
      building: 'Sir Syed Block',
      room: '303',
      priority: 'LOW',
      status: 'OPEN',
      requesterId: 3,
      assignedTechnicianId: null,
      createdAt: '2026-11-22T12:53:57.533Z',
      updatedAt: '2026-11-22T12:53:57.533Z'
    },
    {
      id: 4,
      title: 'Broken podium and student chairs',
      description: 'Three student chairs and the lecture podium hinge are broken.',
      categoryId: 4,
      building: 'Jinnah Block',
      room: '105',
      priority: 'MEDIUM',
      status: 'OPEN',
      requesterId: 3,
      assignedTechnicianId: null,
      createdAt: '2026-11-22T12:53:57.533Z',
      updatedAt: '2026-11-22T12:53:57.533Z'
    }
  ],
  history: [
    { id: 1, requestId: 1, oldStatus: null, newStatus: 'OPEN', actorId: 3, timestamp: '2026-11-22T12:53:57.533Z' },
    { id: 2, requestId: 2, oldStatus: null, newStatus: 'OPEN', actorId: 4, timestamp: '2026-11-22T12:53:57.533Z' },
    { id: 3, requestId: 3, oldStatus: null, newStatus: 'OPEN', actorId: 3, timestamp: '2026-11-22T12:53:57.533Z' },
    { id: 4, requestId: 4, oldStatus: null, newStatus: 'OPEN', actorId: 3, timestamp: '2026-11-22T12:53:57.533Z' }
  ],
  feedback: []
};

if (process.argv[1]?.endsWith('seed.ts')) {
  writeFileSync('seed-data.json', JSON.stringify(seedData, null, 2));
  console.log('Seed data generated successfully.');
}
