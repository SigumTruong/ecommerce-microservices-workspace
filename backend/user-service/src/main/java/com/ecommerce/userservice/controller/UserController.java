package com.ecommerce.userservice.controller;

import com.ecommerce.common.core.ApiResponse;
import com.ecommerce.userservice.dto.UserDto;
import com.ecommerce.userservice.service.UserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/user-service/users")
@Slf4j
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    // API lấy thông tin Profile dựa trên X-User-Id do API Gateway bóc tách và tiêm vào HTTP Header
    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<UserDto>> getUserProfile(
            @RequestHeader("X-User-Id") String userIdHeader,
            @RequestHeader("X-User-Role") String userRoleHeader) {

        log.info("Incoming request to view profile. Injected Gateway Headers -> User ID: {}, Role: {}", userIdHeader, userRoleHeader);

        try {
            // Header X-User-Id thường là email (subject) hoặc id dạng chuỗi
            UserDto userDto;
            if (userIdHeader.contains("@")) {
                userDto = userService.getUserByEmail(userIdHeader);
            } else {
                userDto = userService.getUserById(Long.parseLong(userIdHeader));
            }
            return ResponseEntity.ok(ApiResponse.<UserDto>builder()
                    .success(true)
                    .message("User profile retrieved successfully via Gateway authorization!")
                    .data(userDto)
                    .build());
        } catch (Exception e) {
            log.error("Failed to load user profile: {}", e.getMessage());
            return ResponseEntity.badRequest().body(ApiResponse.<UserDto>builder()
                    .success(false)
                    .message(e.getMessage())
                    .build());
        }
    }
}
