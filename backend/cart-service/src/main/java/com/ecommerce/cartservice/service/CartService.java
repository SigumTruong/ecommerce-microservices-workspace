package com.ecommerce.cartservice.service;

import com.ecommerce.cartservice.dto.CartItemDto;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
@Slf4j
@RequiredArgsConstructor
public class CartService {

    private final RedisTemplate<String, Object> redisTemplate;
    private static final String CART_KEY_PREFIX = "cart:";

    // Lấy giỏ hàng của User từ Redis
    @SuppressWarnings("unchecked")
    public List<CartItemDto> getCart(String userId) {
        log.info("Fetching cart from Redis for user: {}", userId);
        String cartKey = CART_KEY_PREFIX + userId;
        List<CartItemDto> items = (List<CartItemDto>) redisTemplate.opsForValue().get(cartKey);
        return items != null ? items : new ArrayList<>();
    }

    // Thêm hoặc cập nhật giỏ hàng trên Redis
    public List<CartItemDto> addToCart(String userId, CartItemDto item) {
        log.info("Adding item to Redis cart for user: {}, product: {}", userId, item.getProductId());
        List<CartItemDto> cart = getCart(userId);

        boolean itemExists = false;
        for (CartItemDto existingItem : cart) {
            if (existingItem.getProductId().equals(item.getProductId())) {
                existingItem.setQuantity(existingItem.getQuantity() + item.getQuantity());
                itemExists = true;
                break;
            }
        }

        if (!itemExists) {
            cart.add(item);
        }

        String cartKey = CART_KEY_PREFIX + userId;
        redisTemplate.opsForValue().set(cartKey, cart);
        return cart;
    }

    // Xóa giỏ hàng
    public void clearCart(String userId) {
        log.info("Clearing Redis cart for user: {}", userId);
        String cartKey = CART_KEY_PREFIX + userId;
        redisTemplate.delete(cartKey);
    }
}
