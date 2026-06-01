package com.ecommerce.cartservice.controller;

import com.ecommerce.common.core.ApiResponse;
import com.ecommerce.cartservice.dto.CartItemDto;
import com.ecommerce.cartservice.service.CartService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/cart-service/cart")
@Slf4j
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;

    // Xem giỏ hàng cá nhân lấy từ Redis dựa trên X-User-Id được Gateway tiêm vào Header
    @GetMapping
    public ResponseEntity<ApiResponse<List<CartItemDto>>> getCart(
            @RequestHeader("X-User-Id") String userIdHeader) {

        log.info("Fetching cart details from Redis. Gateway User ID: {}", userIdHeader);
        List<CartItemDto> cartItems = cartService.getCart(userIdHeader);
        
        return ResponseEntity.ok(ApiResponse.<List<CartItemDto>>builder()
                .success(true)
                .message("User Redis cart loaded successfully!")
                .data(cartItems)
                .build());
    }

    // Thêm mặt hàng vào giỏ
    @PostMapping
    public ResponseEntity<ApiResponse<List<CartItemDto>>> addToCart(
            @RequestHeader("X-User-Id") String userIdHeader,
            @RequestBody CartItemDto item) {

        log.info("Adding item to cart. Gateway User ID: {}", userIdHeader);
        List<CartItemDto> updatedCart = cartService.addToCart(userIdHeader, item);
        
        return ResponseEntity.ok(ApiResponse.<List<CartItemDto>>builder()
                .success(true)
                .message("Item added to Redis cart successfully!")
                .data(updatedCart)
                .build());
    }

    // Xóa giỏ hàng
    @DeleteMapping
    public ResponseEntity<ApiResponse<String>> clearCart(
            @RequestHeader("X-User-Id") String userIdHeader) {

        log.info("Clearing cart. Gateway User ID: {}", userIdHeader);
        cartService.clearCart(userIdHeader);
        
        return ResponseEntity.ok(ApiResponse.<String>builder()
                .success(true)
                .message("Redis cart cleared successfully!")
                .data("Cart is now empty")
                .build());
    }
}
