// kafka/consumers/inventory.js

const { Kafka: Kafka2 } = require('kafkajs');
const k2 = new Kafka2({ clientId: 'inventory-service', brokers: [process.env.KAFKA_BROKER || 'localhost:9092'] });
const c2 = k2.consumer({ groupId: 'inventory-group' });

async function start() {
  await c2.connect();
  await c2.subscribe({ topic: 'orders', fromBeginning: false });
  await c2.run({ eachMessage: async ({ message }) => {
    const event = JSON.parse(message.value.toString());
    if (event.type === 'OrderCreated') {
      console.log('[Inventory] Reserving items for order', event.order.id);
    }
  }});
}

if (require.main === module) start().catch(console.error);
