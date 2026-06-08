package com.ecommerce.orderservice.controller;

import com.ecommerce.common.dtos.ApiResponse;
import com.ecommerce.orderservice.dto.OrderDto;
import com.ecommerce.orderservice.service.OrderService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/order-service/orders")
@Slf4j
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    // API Đặt hàng đón nhận thông tin người dùng được Gateway xác thực và tiêm vào HTTP Header
    @PostMapping
    public ResponseEntity<ApiResponse<OrderDto>> createOrder(
            @RequestHeader("X-User-Id") String userIdHeader,
            @RequestHeader("X-User-Role") String userRoleHeader,
            @RequestBody OrderDto orderRequest) {

        log.info("Incoming order placement request. Gateway Injected -> User: {}, Role: {}", userIdHeader, userRoleHeader);

        try {
            // Xem email người dùng chính là X-User-Id được Gateway validate và chuyển tiếp
            OrderDto processedOrder = orderService.createOrder(orderRequest, userIdHeader);
            
            return ResponseEntity.ok(ApiResponse.<OrderDto>builder()
                    .success(true)
                    .message("Order placed successfully! Notification event published.")
                    .data(processedOrder)
                    .build());
        } catch (Exception e) {
            log.error("Failed to place order: {}", e.getMessage());
            return ResponseEntity.badRequest().body(ApiResponse.<OrderDto>builder()
                    .success(false)
                    .message(e.getMessage())
                    .build());
        }
    }
}
