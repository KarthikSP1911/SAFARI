package com.safari.service.serviceImpl;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import com.safari.entity.*;
import com.safari.service.DriverService;
import com.safari.service.WalletServices;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.safari.exceptions.CabBookingException;
import com.safari.repository.CabBookingRepository;
import com.safari.repository.UserRepository;
import com.safari.service.RideManagementService;
import com.safari.service.PaymentProcessingService;

@Service
@Slf4j
public class RideManagementServiceImpl implements RideManagementService {

    @Autowired
    private UserRepository userrepo;

    @Autowired
    private CabBookingRepository cabbookingrepo;

    @Autowired
    private DriverService driverService;

    @Autowired
    private WalletServices walletServices;

    @Autowired
    private PaymentProcessingService paymentService;

    @Override
    public CabBooking insertCabBooking(CabBooking cabbooking, String email) {
        if (cabbooking == null) {
            throw new CabBookingException("cabBooking object is null");
        }
        Users user = userrepo.findByEmail(email).orElseThrow(() -> new CabBookingException("enter valid email"));
        List<Driver> drivers = driverService.findAllDrivers();
        if (drivers.isEmpty()) {
            throw new CabBookingException("All drivers are not available");
        }
        List<Driver> newDriver = drivers.stream()
                .filter((driver) -> driver.getNewLocation().equals(cabbooking.getFromLocation()))
                .filter((s) -> s.getStatus().equals(DriverStatus.Available))
                .filter((d) -> d.getCar().getCarType().equals(cabbooking.getCarType()))
                .toList();

        if (newDriver.isEmpty()) {
            throw new CabBookingException("No drivers found for this location");
        }
        Driver driver = newDriver.get(0);
        int distanceInKm = (int) Math.floor(cabbooking.getDistanceInKm());

        cabbooking.setFromDateTime(LocalDateTime.now());
        cabbooking.setToDateTime(LocalDateTime.now().plusMinutes(distanceInKm * 2L));

        cabbooking.setBill(driver.getCar().getPerKmRate() * cabbooking.getDistanceInKm());
        // Driver status is NOT set to Booked here anymore.
        // It will be set only after payment in completeTrip.
        driver.setNewLocation(cabbooking.getToLocation());
        cabbooking.setUser(user);
        cabbooking.setDriver(driver);
        cabbooking.setStatus(Status.Booked);

        return cabbookingrepo.save(cabbooking);
    }

    @Override
    public CabBooking updateCabBooking(Integer cabBookingId, CabBooking cabbooking) {
        if (cabbooking == null) {
            throw new CabBookingException("Cab object is null");
        }
        CabBooking c = cabbookingrepo.findById(cabBookingId)
                .orElseThrow(() -> new CabBookingException("enter valid cab booking id"));
        Driver driver = c.getDriver();
        if (c.getStatus().equals(Status.Cancelled)) {
            throw new CabBookingException("cab is cannot be updated as it is already Cancelled");
        }
        int distanceInKm = (int) Math.floor(cabbooking.getDistanceInKm());
        driver.setNewLocation(cabbooking.getToLocation());
        c.setFromDateTime(LocalDateTime.now());
        c.setToDateTime(LocalDateTime.now().plusMinutes(distanceInKm * 2L));
        c.setToLocation(cabbooking.getToLocation());
        c.setDistanceInKm(cabbooking.getDistanceInKm());
        c.setBill(driver.getCar().getPerKmRate() * cabbooking.getDistanceInKm());
        return cabbookingrepo.save(c);
    }

    @Override
    public String cancelCabBooking(Integer cabBookingId) {
        CabBooking c = cabbookingrepo.findById(cabBookingId)
                .orElseThrow(() -> new CabBookingException("enter valid cab id"));
        if (c.getStatus().equals(Status.Cancelled)) {
            throw new CabBookingException("cab is already Cancelled");
        }
        c.setStatus(Status.Cancelled);
        c.getDriver().setStatus(DriverStatus.Available);
        return "cab booking is cancelled";
    }

    @Override
    public List<CabBooking> viewAllTrips(String email) {
        Users user = userrepo.findByEmail(email).orElseThrow(() -> new CabBookingException("enter valid userId"));
        return user.getCabBookings();
    }

    @Override
    @Transactional
    public CabBooking completeTrip(Integer cabBookingId, String email) {
        CabBooking c = cabbookingrepo.findById(cabBookingId)
                .orElseThrow(() -> new CabBookingException("enter valid cab id"));
        if (c.getStatus().equals(Status.Cancelled)) {
            throw new CabBookingException("cab is already Cancelled");
        }
        if (c.getStatus().equals(Status.COMPLETED)) {
            throw new CabBookingException("cab is already completed");
        }
        Users user = userrepo.findByEmail(email).orElseThrow(() -> new CabBookingException("enter valid userId"));
        Wallet wallet = user.getWallet();
        if (wallet == null) {
            wallet = walletServices.createWallet(user.getEmail());
            user.setWallet(wallet);
            userrepo.save(user);
        }
        walletServices.payRideBill(wallet.getWalletId(), c.getBill());

        // Process Card Payment
        // paymentService.processPayment("DEFAULT_CARD_NO", c.getBill().doubleValue());

        c.setStatus(Status.COMPLETED);

        // Mark driver as Booked
        if (c.getDriver() != null) {
            c.getDriver().setStatus(DriverStatus.Booked);
        }

        // No need for explicit save as this is @Transactional and changes will
        // auto-flush
        return c;
    }

    @Override
    public List<CabBooking> viewAllBookendCab() {
        List<CabBooking> list = cabbookingrepo.findAll();
        List<CabBooking> list1 = new ArrayList<>();
        for (CabBooking c : list) {
            if (c.getStatus().equals(Status.Booked)) {
                list1.add(c);
            }
        }
        return list1;
    }

    @Override
    public CabBooking getBookingById(Integer cabBookingId) {
        return cabbookingrepo.findById(cabBookingId)
                .orElseThrow(() -> new CabBookingException("Booking not found with ID: " + cabBookingId));
    }
}
