import { hashSync } from 'bcryptjs';
import { writeFileSync } from 'node:fs';

try {
  process.loadEnvFile?.();
} catch {}

const now = new Date().toISOString();

const data = {
  users: [
    { id: 1, fullName: 'FixFlow Dispatcher', email: 'dispatcher@fixflow.com', passwordHash: hashSync(process.env.SEED_DISPATCHER_PASSWORD || 'Dispatch123', 10), role: 'DISPATCHER', supportedCategoryIds: [] },
    { id: 2, fullName: 'FixFlow Technician', email: 'technician@fixflow.com', passwordHash: hashSync(process.env.SEED_TECHNICIAN_PASSWORD || 'Tech123456', 10), role: 'TECHNICIAN', supportedCategoryIds: [1, 2, 3, 4] },
    { id: 3, fullName: 'Requester One', email: 'requester1@fixflow.com', passwordHash: hashSync('Request123', 10), role: 'REQUESTER', supportedCategoryIds: [] },
    { id: 4, fullName: 'Requester Two', email: 'requester2@fixflow.com', passwordHash: hashSync('Request123', 10), role: 'REQUESTER', supportedCategoryIds: [] },
    { id: 5, fullName: 'Technician Two', email: 'technician2@fixflow.com', passwordHash: hashSync('Tech123456', 10), role: 'TECHNICIAN', supportedCategoryIds: [1, 2] },
    { id: 6, fullName: 'Technician Three', email: 'technician3@fixflow.com', passwordHash: hashSync('Tech123456', 10), role: 'TECHNICIAN', supportedCategoryIds: [3, 4] }
  ],
  categories: [
    { id: 1, name: 'Electrical', description: 'Electrical maintenance', active: true },
    { id: 2, name: 'Plumbing', description: 'Plumbing maintenance', active: true },
    { id: 3, name: 'IT Support', description: 'Computer and network support', active: true },
    { id: 4, name: 'Furniture', description: 'Furniture maintenance', active: true }
  ],
  requests: [
    { id: 1, title: 'Projector not working', description: 'The projector is not displaying anything in the classroom.', categoryId: 3, building: 'Block A', room: '101', priority: 'HIGH', status: 'OPEN', requesterId: 3, assignedTechnicianId: null, createdAt: now, updatedAt: now },
    { id: 2, title: 'Water leakage problem', description: 'Water is leaking from the classroom ceiling.', categoryId: 2, building: 'Block B', room: '202', priority: 'MEDIUM', status: 'OPEN', requesterId: 4, assignedTechnicianId: null, createdAt: now, updatedAt: now },
    { id: 3, title: 'Electrical fault', description: 'The classroom lights are not working properly.', categoryId: 1, building: 'Block C', room: '303', priority: 'LOW', status: 'OPEN', requesterId: 3, assignedTechnicianId: null, createdAt: now, updatedAt: now }
  ],
  history: [] as any[],
  feedback: [] as any[]
};

data.history = data.requests.map((request, index) => ({
  id: index + 1,
  requestId: request.id,
  oldStatus: null,
  newStatus: 'OPEN',
  actorId: request.requesterId,
  timestamp: new Date(request.createdAt)
}));

writeFileSync('seed-data.json', JSON.stringify(data, null, 2));
console.log('FixFlow seed data created successfully');
