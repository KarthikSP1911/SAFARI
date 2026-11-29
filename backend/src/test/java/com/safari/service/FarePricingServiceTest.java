package com.safari.service;

import com.safari.entity.CarType;
import com.sun.net.httpserver.HttpServer;
import org.junit.jupiter.api.Test;
import org.springframework.web.client.RestClient;

import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.atomic.AtomicReference;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

class FarePricingServiceTest {

    @Test
    void usesTheMlPredictionWhenTheServiceAnswers() throws Exception {
        AtomicReference<String> requestBody = new AtomicReference<>();
        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/predict", exchange -> {
            requestBody.set(new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8));
            byte[] body = "{\"predicted_fare\": 467.456, \"currency\": \"INR\"}".getBytes(StandardCharsets.UTF_8);
            exchange.getResponseHeaders().add("Content-Type", "application/json");
            exchange.sendResponseHeaders(200, body.length);
            try (OutputStream os = exchange.getResponseBody()) {
                os.write(body);
            }
        });
        server.start();
        try {
            String url = "http://127.0.0.1:" + server.getAddress().getPort();
            FarePricingService pricing = new FarePricingService(url, RestClient.builder());

            assertEquals(467.46f, pricing.price(CarType.XL, 28f, 25f), 0.001);
            assertTrue(requestBody.get().contains("\"vehicle_type\":\"Uber XL\""), requestBody.get());
        } finally {
            server.stop(0);
        }
    }

    @Test
    void fallsBackToPerKmRateWhenTheServiceIsDown() {
        // Nothing listens on port 1.
        FarePricingService pricing = new FarePricingService("http://127.0.0.1:1", RestClient.builder());
        assertEquals(15f * 28f, pricing.price(CarType.GO, 28f, 15f), 0.001);
    }

    @Test
    void fallsBackToPerKmRateWhenDisabled() {
        FarePricingService pricing = new FarePricingService("", RestClient.builder());
        assertEquals(40f * 10f, pricing.price(CarType.PREMIER, 10f, 40f), 0.001);
    }
}
