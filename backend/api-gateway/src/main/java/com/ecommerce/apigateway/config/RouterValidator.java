package com.ecommerce.apigateway.config;

import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.stereotype.Component;
import org.springframework.util.AntPathMatcher;

import java.util.List;
import java.util.function.Predicate;

@Component
public class RouterValidator {

    private final AntPathMatcher pathMatcher = new AntPathMatcher();

    // Danh sách các pattern cho endpoint công khai
    public static final List<String> publicApiPatterns = List.of(
            "/api/v1/user-service/auth/**" // Toàn bộ các API đăng nhập, đăng ký, refresh token
    );

    public Predicate<ServerHttpRequest> isSecured =
            request -> publicApiPatterns.stream()
                    .noneMatch(pattern -> pathMatcher.match(pattern, request.getURI().getPath()));
}