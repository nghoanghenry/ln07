# HYBRID ARCHITECTURE NOTES

## Why choose gRPC for synchronous product CRUD and message brokers for async tasks:

- **gRPC**: low-latency, efficient, strict contract via protobuf — good for CRUD and internal RPC between services requiring immediate response (Product Service).
- **RabbitMQ**: flexible routing, reliable delivery, good for task queues and fanout for notification workers; supports TTL/dlx for retry patterns.
- **Kafka**: durable event log, partitioning, consumer groups — ideal for order event pipeline, replay and analytics.

## Example Architecture Flow:

When an order is placed by a frontend:

1. Call OrderService (could be gRPC)
2. OrderService produces OrderCreated event to Kafka
3. Payment/Inventory/Notification services subscribe and react asynchronously
