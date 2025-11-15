// kafka/order-producer.js
// Produces order events

const { Kafka } = require('kafkajs');
const kafka = new Kafka({ clientId: 'order-service', brokers: [process.env.KAFKA_BROKER || 'localhost:9092'] });
const producer = kafka.producer();

async function run() {
  await producer.connect();
  // ensure topic exists (kafkajs does not auto-create on some clusters) - simple approach: send and rely on auto-create
  const order = { id: String(Date.now()), items: [{ sku: 'sku-1', qty: 1 }], total: 100 };
  const event = { type: 'OrderCreated', order };
  await producer.send({ topic: 'orders', messages: [{ value: JSON.stringify(event) }] });
  console.log('Produced order', event);
  await producer.disconnect();
}

if (require.main === module) run().catch(console.error);

module.exports = { run };
