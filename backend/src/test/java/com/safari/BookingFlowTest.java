package com.safari;

import com.safari.config.JwtUtil;
import com.safari.entity.*;
import com.safari.repository.DriverRepository;
import com.safari.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Booking through the real API, exactly as the web client sends it. */
@SpringBootTest
@AutoConfigureMockMvc
class BookingFlowTest {

    @Autowired
    private MockMvc mockMvc;
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private DriverRepository driverRepository;

    @Value("${jwt.secret}")
    private String jwtSecret;

    @Test
    void riderCanBookWithoutSendingBillAndServerComputesIt() throws Exception {
        Users rider = new Users();
        rider.setUsername("booking-rider");
        rider.setPassword("x");
        rider.setEmail("booking-rider@example.com");
        rider.setPhone("9111111111");
        rider.setAddress("Test City");
        rider.setRole("ROLE_USER");
        userRepository.save(rider);

        Driver driver = new Driver();
        driver.setDriverName("Test Driver");
        driver.setEmail("booking-driver@example.com");
        driver.setPassword("x");
        driver.setMobileNo("9222222222");
        driver.setLicenceNo("LIC-BOOKING-1");
        driver.setNewLocation("Test Pickup");
        driver.setStatus(DriverStatus.Available);
        Car car = new Car();
        car.setCarType(CarType.GO);
        car.setCarNumber("TEST 0001");
        car.setPerKmRate(15f);
        car.setDriver(driver);
        driver.setCar(car);
        driverRepository.save(driver);

        // The client never sends "bill": the server derives it from the driver's rate.
        String body = """
                {"fromLocation":"Test Pickup","toLocation":"Test Dropoff","distanceInKm":10,"carType":"GO"}
                """;
        mockMvc.perform(post("/rides")
                .header("Authorization", "Bearer " + JwtUtil.buildToken(rider.getEmail(), "ROLE_USER", jwtSecret))
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.bill").value(150.0))
                .andExpect(jsonPath("$.status").value("Booked"));
    }
}
