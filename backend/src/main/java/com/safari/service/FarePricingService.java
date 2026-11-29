package com.safari.service;

import com.safari.entity.CarType;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.Map;

/**
 * Prices a ride with the same ML model the booking UI quotes from, so the rider
 * is charged the fare they were shown. The server calls the model itself rather
 * than trusting a client-supplied amount. If the ML service is not configured or
 * unavailable, it falls back to the driver's per-km rate.
 */
@Service
@Slf4j
public class FarePricingService {

    // Safari tiers mapped to the vehicle categories the model was trained on
    // (must match ML_VEHICLE_TYPE in client/src/services/FareService.ts).
    private static final Map<CarType, String> ML_VEHICLE_TYPE = Map.of(
            CarType.GO, "Go Mini",
            CarType.XL, "Uber XL",
            CarType.PREMIER, "Premier Sedan");

    private final RestClient mlClient;

    public FarePricingService(@Value("${app.ml.base-url:http://localhost:8000}") String mlBaseUrl,
            RestClient.Builder builder) {
        if (mlBaseUrl == null || mlBaseUrl.isBlank()) {
            this.mlClient = null;
        } else {
            SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
            factory.setConnectTimeout(2000);
            factory.setReadTimeout(5000);
            this.mlClient = builder.baseUrl(mlBaseUrl).requestFactory(factory).build();
        }
    }

    public float price(CarType carType, float distanceKm, float perKmRate) {
        Float predicted = predict(carType, distanceKm);
        return predicted != null ? predicted : perKmRate * distanceKm;
    }

    private Float predict(CarType carType, float distanceKm) {
        if (mlClient == null || carType == null) {
            return null;
        }
        try {
            Map<?, ?> response = mlClient.post()
                    .uri("/predict")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of(
                            "ride_distance", distanceKm,
                            "vehicle_type", ML_VEHICLE_TYPE.get(carType),
                            "payment_method", "Wallet"))
                    .retrieve()
                    .body(Map.class);
            Object fare = response == null ? null : response.get("predicted_fare");
            if (fare instanceof Number n && n.doubleValue() > 0) {
                return Math.round(n.floatValue() * 100) / 100f;
            }
            log.warn("ML service returned no usable fare: {}", response);
        } catch (Exception e) {
            log.warn("ML fare prediction unavailable, using per-km rate: {}", e.getMessage());
        }
        return null;
    }
}
