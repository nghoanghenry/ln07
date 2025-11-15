// rabbitmq/worker_sms.js
// Worker for processing SMS notifications

const amqp2 = require('amqplib');
const RABBIT2 = process.env.RABBITMQ_URL || 'amqp://localhost';

async function startWorker() {
  const conn = await amqp2.connect(RABBIT2);
  const ch = await conn.createChannel();
  const exchange = 'notifications.ex';
  await ch.assertExchange(exchange, 'direct', { durable: true });
  await ch.assertQueue('notifications.main', { durable: true });
  await ch.bindQueue('notifications.main', exchange, 'notifications');

  console.log('SMS worker waiting for messages...');
  ch.consume('notifications.main', async (msg) => {
    if (!msg) return;
    try {
      const payload = JSON.parse(msg.content.toString());
      if (payload.type !== 'sms') return ch.ack(msg);

      console.log('SMS worker processing', payload);
      if (Math.random() < 0.2) throw new Error('Simulated sms failure');

      console.log('SMS sent to', payload.to);
      ch.ack(msg);
    } catch (err) {
      console.error('SMS worker error:', err.message);
      const headers = msg.properties.headers || {};
      const attempts = (headers.attempts || 0) + 1;
      if (attempts >= 3) {
        console.error('Max attempts reached for SMS', msg.content.toString());
        ch.ack(msg);
      } else {
        ch.publish(exchange, 'notifications.retry', msg.content, { headers: { attempts } });
        ch.ack(msg);
        console.log('SMS Requeued to retry queue, attempts=', attempts);
      }
    }
  }, { noAck: false });
}

if (require.main === module) startWorker().catch(console.error);
