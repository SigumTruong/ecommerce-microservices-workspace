package com.ecommerce.orderservice.service;

import com.ecommerce.common.event.OrderPlacedEvent;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

@Service
@Slf4j
@RequiredArgsConstructor
public class OrderEventProducer {

    private final KafkaTemplate<String, OrderPlacedEvent> kafkaTemplate;

    @Value("${kafka.topic.order-placed}")
    private String orderPlacedTopic;

    public void sendOrderPlacedEvent(OrderPlacedEvent event) {
        try {
            log.info("🚀 Publishing Order Placed Event for order number: {}", event.getOrderNumber());
            kafkaTemplate.send(orderPlacedTopic, event.getOrderNumber(), event);
        } catch (Exception e) {
            log.error("❌ Failed to publish Order Placed Event for order number: {}. Error: {}", event.getOrderNumber(), e.getMessage());
        }
    }
}