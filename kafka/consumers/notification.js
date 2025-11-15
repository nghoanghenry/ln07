// kafka/consumers/notification.js
const { Kafka: Kafka3 } = require('kafkajs');
const k3 = new Kafka3({ clientId: 'notification-service', brokers: [process.env.KAFKA_BROKER || 'localhost:9092'] });
const c3 = k3.consumer({ groupId: 'notification-group' });

async function start() {
  await c3.connect();
  await c3.subscribe({ topic: 'orders', fromBeginning: false });
  await c3.run({ eachMessage: async ({ message }) => {
    const event = JSON.parse(message.value.toString());
    if (event.type === 'OrderCreated') {
      console.log('[Notification] Send order confirmation for', event.order.id);
    }
  }});
}

if (require.main === module) start().catch(console.error);
