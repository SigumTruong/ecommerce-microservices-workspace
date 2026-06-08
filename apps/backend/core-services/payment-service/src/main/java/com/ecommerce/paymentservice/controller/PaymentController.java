package com.ecommerce.paymentservice.controller;

import com.ecommerce.common.dtos.ApiResponse;
import com.ecommerce.paymentservice.dto.PaymentDto;
import com.ecommerce.paymentservice.service.PaymentService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/payment-service/payments")
@Slf4j
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    // API thực hiện thanh toán cho đơn hàng
    @PostMapping
    public ResponseEntity<ApiResponse<PaymentDto>> processPayment(@RequestBody PaymentDto paymentDto) {
        log.info("Request processing payment received...");
        try {
            PaymentDto processed = paymentService.processPayment(paymentDto);
            return ResponseEntity.ok(ApiResponse.<PaymentDto>builder()
                    .success(true)
                    .message("Payment transaction processed successfully!")
                    .data(processed)
                    .build());
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.<PaymentDto>builder()
                    .success(false)
                    .message(e.getMessage())
                    .build());
        }
    }

    // API kiểm tra trạng thái thanh toán của 1 đơn hàng
    @GetMapping("/order/{orderNumber}")
    public ResponseEntity<ApiResponse<PaymentDto>> getPaymentStatus(@PathVariable String orderNumber) {
        log.info("Request checking transaction status for order number: {}", orderNumber);
        try {
            PaymentDto status = paymentService.getPaymentStatus(orderNumber);
            return ResponseEntity.ok(ApiResponse.<PaymentDto>builder()
                    .success(true)
                    .message("Payment transaction status retrieved!")
                    .data(status)
                    .build());
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.<PaymentDto>builder()
                    .success(false)
                    .message(e.getMessage())
                    .build());
        }
    }
}
