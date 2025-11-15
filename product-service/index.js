// product-service/index.js
// Minimal gRPC ProductService using in-memory store

const path = require('path');
const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const PROTO_PATH = path.join(__dirname, '..', 'proto', 'product.proto');

const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true
});
const protoDescriptor = grpc.loadPackageDefinition(packageDefinition).product;

const products = new Map();
let idCounter = 1;

function Create(call, callback) {
  const p = call.request;
  const id = String(idCounter++);
  const product = { id, name: p.name, description: p.description, price: p.price };
  products.set(id, product);
  callback(null, { success: true, message: 'Created', product });
}

function Get(call, callback) {
  const id = call.request.id;
  const product = products.get(id) || {};
  callback(null, product);
}

function Update(call, callback) {
  const p = call.request;
  if (!products.has(p.id)) return callback(null, { success: false, message: 'Not found' });
  products.set(p.id, { id: p.id, name: p.name, description: p.description, price: p.price });
  callback(null, { success: true, message: 'Updated', product: p });
}

function Delete(call, callback) {
  const id = call.request.id;
  const ok = products.delete(id);
  callback(null, { success: ok, message: ok ? 'Deleted' : 'Not found' });
}

function List(call, callback) {
  callback(null, { products: Array.from(products.values()) });
}

function getServer() {
  const server = new grpc.Server();
  server.addService(protoDescriptor.ProductService.service, { Create, Get, Update, Delete, List });
  return server;
}

if (require.main === module) {
  const server = getServer();
  const bindAddr = '0.0.0.0:50051';
  server.bindAsync(bindAddr, grpc.ServerCredentials.createInsecure(), () => {
    console.log('gRPC ProductService listening on', bindAddr);
    server.start();
  });
}

module.exports = { getServer };
