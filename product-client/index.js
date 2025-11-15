// product-client/index.js
// Simple CLI client to test CRUD operations

const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');
const PROTO_PATH = path.join(__dirname, '..', 'proto', 'product.proto');

const packageDefinition = protoLoader.loadSync(PROTO_PATH, { keepCase: true });
const ProductProto = grpc.loadPackageDefinition(packageDefinition).product;

const client = new ProductProto.ProductService('localhost:50051', grpc.credentials.createInsecure());

function run() {
  client.Create({ name: 'Widget', description: 'A useful widget', price: 9.99 }, (err, res) => {
    if (err) return console.error(err);
    console.log('Created', res.product);

    client.List({}, (err, list) => {
      console.log('List ->', list.products);

      const id = res.product.id;
      client.Get({ id }, (err, prod) => {
        console.log('Get ->', prod);

        client.Update({ id, name: 'Widget v2', description: 'Updated', price: 12.5 }, (err, upd) => {
          console.log('Update ->', upd.message);

          client.Delete({ id }, (err, d) => {
            console.log('Delete ->', d.message);
          });
        });
      });
    });
  });
}

if (require.main === module) run();
