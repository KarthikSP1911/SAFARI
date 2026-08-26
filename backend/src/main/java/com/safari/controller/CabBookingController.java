package com.safari.controller;

import com.safari.entity.CabBooking;
import com.safari.entity.Users;
import com.safari.service.RideManagementService;
import com.safari.service.UserService;
import jakarta.validation.Valid;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/rides")
@Slf4j
public class CabBookingController {

    /*
     * 
     * {
     * "fromLocation": "delhi",
     * "toLocation": "pune",
     * "distanceInKm": 15.0,
     * "bill": 500.0
     * 
     * }
     */

    @Autowired
    private RideManagementService cabBookingService;

    @Autowired
    private UserService userService;

    private boolean isAdmin(Authentication authentication) {
        return authentication.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .anyMatch("ROLE_ADMIN"::equals);
    }

    /**
     * Handles the creation of a new cab booking.
     *
     * @param cabBooking     The cab booking details to insert.
     * @param authentication Authentication object containing user information.
     * @return The inserted cab booking.
     */
    @PostMapping
    public ResponseEntity<CabBooking> saveCabBookingHandler(@Valid @RequestBody CabBooking cabBooking,
            Authentication authentication) {

        String email = authentication.getName();
        log.info(email + " user email");

        Users user = userService.getUserDetailsByEmail(email);
        CabBooking cabBooking1 = cabBookingService.insertCabBooking(cabBooking, user.getEmail());
        return ResponseEntity.ok(cabBooking1);
    }

    /**
     * Handles the update of an existing cab booking.
     *
     * @param cabBooking   The updated cab booking details.
     * @param cabBookingId The ID of the cab booking to update.
     * @return The updated cab booking.
     */
    @PatchMapping("/{cabBookingId}")
    public ResponseEntity<CabBooking> updateCabBookingHandler(@RequestBody CabBooking cabBooking,
            @PathVariable Integer cabBookingId, Authentication authentication) {
        CabBooking cabBooking1 = cabBookingService.updateCabBooking(cabBookingId, cabBooking,
                authentication.getName(), isAdmin(authentication));
        return ResponseEntity.ok(cabBooking1);
    }

    /**
     * Handles the cancellation of a cab booking.
     *
     * @param cabBookingId The ID of the cab booking to cancel.
     * @return A message indicating the result of the cancellation.
     */
    @PatchMapping("/cancel/{cabBookingId}")
    public ResponseEntity<String> cancelCabBookingHandler(@PathVariable Integer cabBookingId,
            Authentication authentication) {
        String message = cabBookingService.cancelCabBooking(cabBookingId, authentication.getName(),
                isAdmin(authentication));
        return ResponseEntity.ok(message);
    }

    /**
     * Handles the retrieval of the booking history for a user.
     *
     * @param authentication Authentication object containing user information.
     * @return A list of cab bookings representing the user's trips.
     */
    @GetMapping("/history")
    public ResponseEntity<List<CabBooking>> getAllCabBookingHandler(Authentication authentication) {
        String email = authentication.getName();
        log.info(email + " user email");
        List<CabBooking> cabBookings = cabBookingService.viewAllTrips(email);
        return ResponseEntity.ok(cabBookings);
    }

    /**
     * Handles the completion of a cab trip.
     *
     * @param cabBookingId   The ID of the cab booking to mark as completed.
     * @param authentication Authentication object containing user information.
     * @return The completed cab booking.
     */
    @PostMapping("/completeTrip/{cabBookingId}")
    public ResponseEntity<CabBooking> completeTripHandler(@PathVariable Integer cabBookingId,
            Authentication authentication) {
        Users user = userService.getUserDetailsByEmail(authentication.getName());
        CabBooking cabBooking = cabBookingService.completeTrip(cabBookingId, user.getEmail());
        return ResponseEntity.ok(cabBooking);
    }

    /**
     * Handles the retrieval of the booking history for all cab bookings.
     *
     * @return A list of cab bookings representing all booked cab trips.
     */
    @GetMapping("/admin/history")
    public ResponseEntity<List<CabBooking>> getAllCabBookingHandler() {
        List<CabBooking> cabBookings = cabBookingService.viewAllBookendCab();
        return ResponseEntity.ok(cabBookings);
    }

    @GetMapping("/{cabBookingId}")
    public ResponseEntity<CabBooking> getBookingByIdHandler(@PathVariable Integer cabBookingId,
            Authentication authentication) {
        CabBooking cabBooking = cabBookingService.getBookingById(cabBookingId, authentication.getName(),
                isAdmin(authentication));
        return ResponseEntity.ok(cabBooking);
    }
}
