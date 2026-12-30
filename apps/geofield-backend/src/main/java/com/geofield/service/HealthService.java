package com.geofield.service;

import com.geofield.dto.HealthResponse;
import java.time.Clock;
import java.time.Instant;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class HealthService {

    private final Clock clock;
    private final String serviceName;
    private final String version;

    public HealthService(
            Clock clock,
            @Value("${spring.application.name:geofield-backend}") String serviceName,
            @Value("${app.version:0.1.0-SNAPSHOT}") String version
    ) {
        this.clock = clock;
        this.serviceName = serviceName;
        this.version = version;
    }

    public HealthResponse checkHealth() {
        return new HealthResponse("UP", serviceName, version, Instant.now(clock));
    }
}
