// rabbitmq/producer.js
// Sends notification messages to RabbitMQ exchange. Messages include type: 'email' or 'sms'.

const amqp = require('amqplib');

const RABBIT = process.env.RABBITMQ_URL || 'amqp://localhost';

async function publishNotification(payload) {
  const conn = await amqp.connect(RABBIT);
  const ch = await conn.createChannel();

  // exchange and queues setup for main and retry
  const exchange = 'notifications.ex';
  await ch.assertExchange(exchange, 'direct', { durable: true });

  // main queue
  await ch.assertQueue('notifications.main', { durable: true });
  await ch.bindQueue('notifications.main', exchange, 'notifications');

  // retry queue with TTL and dead-letter back to main
  await ch.assertQueue('notifications.retry', {
    durable: true,
    arguments: {
      'x-dead-letter-exchange': exchange,
      'x-dead-letter-routing-key': 'notifications',
      'x-message-ttl': 5000
    }
  });
  await ch.bindQueue('notifications.retry', exchange, 'notifications.retry');

  const content = Buffer.from(JSON.stringify(payload));
  ch.publish(exchange, 'notifications', content, { persistent: true });
  console.log('Published', payload);
  await ch.close();
  await conn.close();
}

if (require.main === module) {
  // example: node producer.js '{"type":"email","to":"user@example.com","subject":"Hi","body":"Hello"}'
  const arg = process.argv[2];
  const payload = arg ? JSON.parse(arg) : { type: 'email', to: 'hi@example.com', subject: 'Hello', body: 'Welcome' };
  publishNotification(payload).catch(console.error);
}

module.exports = { publishNotification };
