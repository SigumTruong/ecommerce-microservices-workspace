package com.ecommerce.productservice.controller;

import com.ecommerce.common.dtos.ApiResponse;
import com.ecommerce.productservice.dto.ProductDto;
import com.ecommerce.productservice.service.ProductService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/product-service/products")
@Slf4j
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;

    // Lấy toàn bộ sản phẩm công khai
    @GetMapping
    public ResponseEntity<ApiResponse<List<ProductDto>>> getAllProducts() {
        log.info("Fetching public product listing...");
        List<ProductDto> products = productService.getAllProducts();
        return ResponseEntity.ok(ApiResponse.<List<ProductDto>>builder()
                .success(true)
                .message("Products retrieved successfully!")
                .data(products)
                .build());
    }

    // Lấy chi tiết 1 sản phẩm
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ProductDto>> getProductById(@PathVariable Long id) {
        try {
            ProductDto product = productService.getProductById(id);
            return ResponseEntity.ok(ApiResponse.<ProductDto>builder()
                    .success(true)
                    .message("Product details retrieved successfully!")
                    .data(product)
                    .build());
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.<ProductDto>builder()
                    .success(false)
                    .message(e.getMessage())
                    .build());
        }
    }

    // Thêm sản phẩm mới (chỉ demo)
    @PostMapping
    public ResponseEntity<ApiResponse<ProductDto>> createProduct(@RequestBody ProductDto productDto) {
        log.info("Creating new product in inventory...");
        ProductDto created = productService.createProduct(productDto);
        return ResponseEntity.ok(ApiResponse.<ProductDto>builder()
                .success(true)
                .message("Product added successfully!")
                .data(created)
                .build());
    }
}
