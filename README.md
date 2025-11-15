# Node.js Messaging gRPC Demo

Demo repository showing hybrid architecture combining gRPC, RabbitMQ, and Kafka.

## Quick Start

### 1. Start Docker services

```bash
docker-compose up -d
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start gRPC Product Service

```bash
npm run start:product
```

### 4. Run Product Client

```bash
npm run start:product-client
```

### 5. Start RabbitMQ Workers

```bash
npm run start:email-worker &
npm run start:sms-worker &
```

### 6. Publish Notifications

```bash
npm run publish-notif
# or with custom payload:
npm run publish-notif -- '{"type":"email","to":"user@example.com","subject":"Hi","body":"Hello"}'
```

### 7. Start Kafka Consumers

```bash
npm run start:payment &
npm run start:inventory &
npm run start:notification &
```

### 8. Produce Order Events

```bash
npm run produce-order
```

## Architecture Overview

- **gRPC**: Synchronous Product CRUD operations
- **RabbitMQ**: Async notification task queue with retry mechanism
- **Kafka**: Event streaming for order processing pipeline

See `hybrid/notes.md` for architectural details.
