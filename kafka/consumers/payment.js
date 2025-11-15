// kafka/consumers/payment.js
// Payment Service consumer listens to orders topic

const { Kafka } = require('kafkajs');
const kafka = new Kafka({ clientId: 'payment-service', brokers: [process.env.KAFKA_BROKER || 'localhost:9092'] });
const consumer = kafka.consumer({ groupId: 'payment-group' });

async function start() {
  await consumer.connect();
  await consumer.subscribe({ topic: 'orders', fromBeginning: false });
  await consumer.run({
    eachMessage: async ({ topic, partition, message }) => {
      const event = JSON.parse(message.value.toString());
      if (event.type === 'OrderCreated') {
        console.log('[Payment] Processing payment for order', event.order.id);
        // simulate payment success then produce PaymentProcessed event
      }
    }
  });
}

if (require.main === module) start().catch(console.error);
