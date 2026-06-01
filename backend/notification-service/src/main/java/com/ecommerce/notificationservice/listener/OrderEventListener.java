package com.ecommerce.notificationservice.listener;

import com.ecommerce.common.event.OrderPlacedEvent;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
@Slf4j
public class OrderEventListener {

    @KafkaListener(topics = "${kafka.topic.order-placed}", groupId = "${spring.kafka.consumer.group-id}")
    public void handleOrderPlacedEvent(OrderPlacedEvent orderPlacedEvent) {
        log.info("✅ Received Order Placed Event for order number: {}", orderPlacedEvent.getOrderNumber());

        // TODO: Implement logic to send an email/SMS to the user
        // e.g., emailService.sendOrderConfirmation(orderPlacedEvent.getUserEmail(), orderPlacedEvent);

        log.info("Simulating sending confirmation email to: {}", orderPlacedEvent.getUserEmail());
    }
}