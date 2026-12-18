const fs = require('fs');

const base = '{{baseUrl}}';
const auth = (token) => [{ key: 'Authorization', value: 'Bearer {{' + token + '}}' }];
const json = (body) => ({
  mode: 'raw',
  raw: JSON.stringify(body, null, 2),
  options: { raw: { language: 'json' } }
});

function makeRequest(name, method, path, body, token, expected, testCode) {
  const item = {
    name,
    request: {
      method,
      header: body ? [{ key: 'Content-Type', value: 'application/json' }] : [],
      url: base + path,
      ...(body ? { body: json(body) } : {}),
      ...(token ? { auth: { type: 'bearer', bearer: [{ key: 'token', value: '{{' + token + '}}' }] } } : {})
    },
    event: [{
      listen: 'test',
      script: {
        type: 'text/javascript',
        exec: [
          `pm.test("Expected status ${expected}", function () { pm.response.to.have.status(${expected}); });`,
          ...testCode
        ]
      }
    }]
  };
  return item;
}

const items = [];

items.push(makeRequest(
  '01 - Register requester',
  'POST', '/auth/register',
  { fullName: 'Postman Requester', email: '{{requesterEmail}}', password: 'Postman123' },
  null, 201,
  [
    'const body = pm.response.json();',
    'const data = body.data || body;',
    'pm.test("Requester registered", function () { pm.expect(data.accessToken).to.be.a("string"); });'
  ]
));

items[0].event.unshift({
  listen: 'prerequest',
  script: {
    type: 'text/javascript',
    exec: [
      'if (!pm.collectionVariables.get("requesterEmail")) {',
      '  pm.collectionVariables.set("requesterEmail", "postman" + Date.now() + "@fixflow.com");',
      '}'
    ]
  }
});

items.push(makeRequest(
  '02 - Login requester',
  'POST', '/auth/login',
  { email: '{{requesterEmail}}', password: 'Postman123' },
  null, 200,
  [
    'const body = pm.response.json();',
    'const data = body.data || body;',
    'pm.collectionVariables.set("requesterToken", data.accessToken);',
    'pm.test("Requester token received", function () { pm.expect(data.accessToken).to.be.a("string"); });'
  ]
));

items.push(makeRequest(
  '03 - Login dispatcher',
  'POST', '/auth/login',
  { email: 'dispatcher@fixflow.com', password: 'Dispatch123' },
  null, 200,
  [
    'const body = pm.response.json();',
    'const data = body.data || body;',
    'pm.collectionVariables.set("dispatcherToken", data.accessToken);',
    'pm.test("Dispatcher token received", function () { pm.expect(data.accessToken).to.be.a("string"); });'
  ]
));

items.push(makeRequest(
  '04 - Login technician',
  'POST', '/auth/login',
  { email: 'technician@fixflow.com', password: 'Tech123456' },
  null, 200,
  [
    'const body = pm.response.json();',
    'const data = body.data || body;',
    'pm.collectionVariables.set("technicianToken", data.accessToken);',
    'pm.test("Technician token received", function () { pm.expect(data.accessToken).to.be.a("string"); });'
  ]
));

items.push(makeRequest(
  '05 - Create maintenance request',
  'POST', '/requests',
  {
    title: 'Postman classroom computer issue',
    description: 'The classroom computer is not starting and needs technical support.',
    categoryId: 3,
    building: 'Block A',
    room: '101',
    priority: 'HIGH'
  },
  'requesterToken', 201,
  [
    'const body = pm.response.json();',
    'const data = body.data || body;',
    'pm.collectionVariables.set("requestId", data.id);',
    'pm.test("Request ID received", function () { pm.expect(data.id).to.exist; });'
  ]
));

items.push(makeRequest(
  '06 - Requester views own requests',
  'GET', '/requests/my', null,
  'requesterToken', 200,
  [
    'pm.test("Own requests returned", function () { pm.expect(pm.response.json().success).to.eql(true); });'
  ]
));

items.push(makeRequest(
  '07 - Dispatcher views filtered requests',
  'GET', '/requests?page=1&limit=5&status=OPEN', null,
  'dispatcherToken', 200,
  [
    'const body = pm.response.json();',
    'const data = body.data || body;',
    'pm.test("Pagination fields exist", function () {',
    '  pm.expect(data).to.have.property("items");',
    '  pm.expect(data).to.have.property("total");',
    '  pm.expect(data).to.have.property("page");',
    '});'
  ]
));

items.push(makeRequest(
  '08 - Requester forbidden from dispatcher list (403)',
  'GET', '/requests', null,
  'requesterToken', 403, []
));

items.push(makeRequest(
  '09 - Missing token (401)',
  'GET', '/categories', null,
  null, 401, []
));

items.push(makeRequest(
  '10 - Invalid request data (400)',
  'POST', '/requests',
  {
    title: 'Bad',
    description: 'Short',
    categoryId: 1,
    building: 'Block A',
    room: '101',
    priority: 'HIGH'
  },
  'requesterToken', 400, []
));

items.push(makeRequest(
  '11 - Dispatcher assigns technician',
  'PATCH', '/requests/{{requestId}}/assign',
  { technicianId: 2 },
  'dispatcherToken', 200,
  [
    'pm.test("Request assigned", function () { pm.expect(pm.response.code).to.eql(200); });'
  ]
));

items.push(makeRequest(
  '12 - Assign request that does not exist (404)',
  'PATCH', '/requests/999999/assign',
  { technicianId: 2 },
  'dispatcherToken', 404, []
));

items.push(makeRequest(
  '13 - Technician starts work',
  'PATCH', '/requests/{{requestId}}/start', null,
  'technicianToken', 200, []
));

items.push(makeRequest(
  '14 - Technician resolves request',
  'PATCH', '/requests/{{requestId}}/resolve',
  { resolutionNote: 'The computer power connection was checked and the issue has been fixed.' },
  'technicianToken', 200, []
));

items.push(makeRequest(
  '15 - Requester closes request',
  'PATCH', '/requests/{{requestId}}/close', null,
  'requesterToken', 200, []
));

items.push(makeRequest(
  '16 - Requester submits feedback',
  'POST', '/requests/{{requestId}}/feedback',
  { rating: 5, comment: 'The issue was resolved successfully.' },
  'requesterToken', 201, []
));

items.push(makeRequest(
  '17 - Duplicate feedback (409)',
  'POST', '/requests/{{requestId}}/feedback',
  { rating: 4, comment: 'Trying to submit feedback again.' },
  'requesterToken', 409, []
));

const collection = {
  info: {
    name: 'FixFlow - Acceptance Tests',
    description: 'Automated FixFlow API workflow and negative acceptance tests.',
    schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json'
  },
  variable: [
    { key: 'baseUrl', value: 'http://localhost:3000/api' },
    { key: 'requesterEmail', value: '' },
    { key: 'requesterToken', value: '' },
    { key: 'dispatcherToken', value: '' },
    { key: 'technicianToken', value: '' },
    { key: 'requestId', value: '' }
  ],
  item: items
};

fs.mkdirSync('postman', { recursive: true });
fs.writeFileSync(
  'postman/FixFlow-Collection.json',
  JSON.stringify(collection, null, 2)
);

console.log('Postman collection created successfully.');
console.log('Total requests: ' + items.length);
