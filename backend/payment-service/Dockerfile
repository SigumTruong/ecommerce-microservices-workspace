# Stage 1: Extraction stage (Tách lớp JAR)
FROM eclipse-temurin:21-jre-alpine AS extractor
WORKDIR /app
COPY build/libs/*.jar app.jar
RUN java -Djarmode=layertools -jar app.jar extract

# Stage 2: Production JRE stage (Chạy có bảo mật không root)
FROM eclipse-temurin:21-jre-alpine
RUN apk add --no-cache curl

# Tạo người dùng không đặc quyền root
RUN addgroup -S ecommerce && adduser -S ecommerce -G ecommerce
USER ecommerce
WORKDIR /app

# Copy các lớp đã phân tách (Tận dụng bộ nhớ đệm cache của Docker)
COPY --from=extractor --chown=ecommerce:ecommerce /app/dependencies/ ./
COPY --from=extractor --chown=ecommerce:ecommerce /app/spring-boot-loader/ ./
COPY --from=extractor --chown=ecommerce:ecommerce /app/snapshot-dependencies/ ./
COPY --from=extractor --chown=ecommerce:ecommerce /app/application/ ./

ENV JAVA_OPTS="-Xms512m -Xmx512m"
ENTRYPOINT exec java $JAVA_OPTS org.springframework.boot.loader.launch.JarLauncher
