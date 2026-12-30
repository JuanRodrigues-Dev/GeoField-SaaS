package com.geofield.service;

import static org.assertj.core.api.Assertions.assertThat;

import com.geofield.dto.HealthResponse;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import org.junit.jupiter.api.Test;

class HealthServiceTest {

    @Test
    void shouldReturnUpStatusWithFixedTimestampAndServiceMetadata() {
        Instant fixedNow = Instant.parse("2026-12-30T22:00:00Z");
        Clock fixedClock = Clock.fixed(fixedNow, ZoneOffset.UTC);
        HealthService healthService = new HealthService(fixedClock, "geofield-backend", "0.1.0-SNAPSHOT");

        HealthResponse response = healthService.checkHealth();

        assertThat(response.status()).isEqualTo("UP");
        assertThat(response.service()).isEqualTo("geofield-backend");
        assertThat(response.version()).isEqualTo("0.1.0-SNAPSHOT");
        assertThat(response.timestamp()).isEqualTo(fixedNow);
    }
}
