package com.ecommerce.orderservice.service;

import com.ecommerce.common.event.OrderPlacedEvent;
import com.ecommerce.orderservice.dto.OrderDto;
import com.ecommerce.orderservice.model.Order;
import com.ecommerce.orderservice.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@Slf4j
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final OrderEventProducer orderEventProducer;

    @Transactional
    public OrderDto createOrder(OrderDto orderRequest, String userEmail) {
        log.info("Processing order creation for user email: {}", userEmail);

        // 1. Logic to create and save the order in database
        String generatedOrderNumber = UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        Order order = Order.builder()
                .orderNumber(generatedOrderNumber)
                .userEmail(userEmail)
                .totalAmount(orderRequest.getTotalAmount())
                .build();

        Order savedOrder = orderRepository.save(order);
        log.info("Order saved successfully in DB with ID: {}", savedOrder.getId());

        // 2. Create the event payload
        OrderPlacedEvent event = new OrderPlacedEvent(
                savedOrder.getOrderNumber(),
                savedOrder.getUserEmail(),
                savedOrder.getTotalAmount()
        );

        // 3. Send the event to Kafka (Event-Driven architecture)
        orderEventProducer.sendOrderPlacedEvent(event);

        return OrderDto.builder()
                .orderNumber(savedOrder.getOrderNumber())
                .userEmail(savedOrder.getUserEmail())
                .totalAmount(savedOrder.getTotalAmount())
                .build();
    }
}