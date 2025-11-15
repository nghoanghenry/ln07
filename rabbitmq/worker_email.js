// rabbitmq/worker_email.js
// Worker for processing email notifications with retry mechanism using retry queue

const amqp = require('amqplib');
const RABBIT = process.env.RABBITMQ_URL || 'amqp://localhost';

async function startWorker() {
  const conn = await amqp.connect(RABBIT);
  const ch = await conn.createChannel();
  const exchange = 'notifications.ex';
  await ch.assertExchange(exchange, 'direct', { durable: true });
  await ch.assertQueue('notifications.main', { durable: true });
  await ch.bindQueue('notifications.main', exchange, 'notifications');

  console.log('Email worker waiting for messages...');
  ch.consume('notifications.main', async (msg) => {
    if (!msg) return;
    try {
      const payload = JSON.parse(msg.content.toString());
      if (payload.type !== 'email') return ch.ack(msg);

      // simulate processing
      console.log('Email worker processing', payload);
      // simulate flaky failure randomly
      if (Math.random() < 0.3) throw new Error('Simulated send email failure');

      // success
      console.log('Email sent to', payload.to);
      ch.ack(msg);
    } catch (err) {
      console.error('Email worker error:', err.message);
      // read attempts header
      const headers = msg.properties.headers || {};
      const attempts = (headers.attempts || 0) + 1;
      if (attempts >= 3) {
        console.error('Max attempts reached for', msg.content.toString());
        ch.ack(msg); // drop or store to dead-letter store
      } else {
        // publish to retry queue (exchange route notifications.retry) with attempts header
        ch.publish(exchange, 'notifications.retry', msg.content, { headers: { attempts } });
        ch.ack(msg);
        console.log('Requeued to retry queue, attempts=', attempts);
      }
    }
  }, { noAck: false });
}

if (require.main === module) startWorker().catch(console.error);
