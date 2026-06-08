package com.ecommerce.apigateway.config;

import com.ecommerce.common.security.JwtTokenUtil;
import io.jsonwebtoken.Claims;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.HttpStatus;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.http.server.reactive.ServerHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

@Component
@Slf4j
public class AuthenticationFilter implements GlobalFilter, Ordered {

    @Autowired
    private RouterValidator routerValidator;

    @Autowired
    private JwtTokenUtil jwtUtil;

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        ServerHttpRequest request = exchange.getRequest();

        // Nếu là endpoint cần bảo mật
        if (routerValidator.isSecured.test(request)) {
            log.info("🔑 Secured route detected: {}", request.getURI());

            // Kiểm tra header 'Authorization'
            if (!request.getHeaders().containsKey("Authorization") || !request.getHeaders().getOrEmpty("Authorization").get(0).startsWith("Bearer ")) {
                log.warn("Missing or invalid Authorization header for secured route");
                return this.onError(exchange, "Missing or invalid Authorization header", HttpStatus.UNAUTHORIZED);
            }

            final String token = request.getHeaders().getOrEmpty("Authorization").get(0).substring(7);

            try {
                // Giải mã Token lấy Claims người dùng
                Claims claims = jwtUtil.getAllClaimsFromToken(token);
                
                // Nhúng thông tin giải mã vào Headers mới
                ServerHttpRequest modifiedRequest = request.mutate()
                        .header("X-User-Id", claims.getSubject())
                        .header("X-User-Role", claims.get("role", String.class))
                        .build();
                
                log.info("✅ Token validated. User: {}, Role: {}. Forwarding...", claims.getSubject(), claims.get("role", String.class));
                return chain.filter(exchange.mutate().request(modifiedRequest).build());
            } catch (Exception e) {
                log.error("❌ Invalid token: {}", e.getMessage());
                return this.onError(exchange, "Invalid or expired token", HttpStatus.UNAUTHORIZED);
            }
        }
        return chain.filter(exchange);
    }

    private Mono<Void> onError(ServerWebExchange exchange, String err, HttpStatus httpStatus) {
        ServerHttpResponse response = exchange.getResponse();
        response.setStatusCode(httpStatus);
        return response.setComplete();
    }

    @Override
    public int getOrder() {
        // Chạy filter này với độ ưu tiên cao nhất
        return -1;
    }
}