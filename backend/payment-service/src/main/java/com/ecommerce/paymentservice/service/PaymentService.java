package com.ecommerce.paymentservice.service;

import com.ecommerce.paymentservice.dto.PaymentDto;
import com.ecommerce.paymentservice.model.Payment;
import com.ecommerce.paymentservice.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Slf4j
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository paymentRepository;

    @Transactional
    public PaymentDto processPayment(PaymentDto paymentDto) {
        log.info("Processing transaction payment for order: {} with amount: {}", paymentDto.getOrderNumber(), paymentDto.getAmount());

        // Mô phỏng nghiệp vụ thanh toán (mặc định thành công)
        Payment payment = Payment.builder()
                .orderNumber(paymentDto.getOrderNumber())
                .amount(paymentDto.getAmount())
                .status("SUCCESS")
                .build();

        Payment savedPayment = paymentRepository.save(payment);
        log.info("Payment saved with status: {} in DB ID: {}", savedPayment.getStatus(), savedPayment.getId());

        return PaymentDto.builder()
                .orderNumber(savedPayment.getOrderNumber())
                .amount(savedPayment.getAmount())
                .status(savedPayment.getStatus())
                .build();
    }

    @Transactional(readOnly = true)
    public PaymentDto getPaymentStatus(String orderNumber) {
        log.info("Fetching transaction status for order number: {}", orderNumber);
        Payment payment = paymentRepository.findByOrderNumber(orderNumber)
                .orElseThrow(() -> new RuntimeException("No transaction found for order number: " + orderNumber));

        return PaymentDto.builder()
                .orderNumber(payment.getOrderNumber())
                .amount(payment.getAmount())
                .status(payment.getStatus())
                .build();
    }
}
