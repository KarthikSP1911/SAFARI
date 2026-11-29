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
import com.safari.service.FarePricingService;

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

    @Autowired
    private FarePricingService farePricingService;

    @Override
    @Transactional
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

        cabbooking.setBill(farePricingService.price(cabbooking.getCarType(), cabbooking.getDistanceInKm(),
                driver.getCar().getPerKmRate()));
        // Mark the driver Booked immediately so a second concurrent booking
        // can't also match them while this ride is in progress.
        driver.setStatus(DriverStatus.Booked);
        driver.setNewLocation(cabbooking.getToLocation());
        cabbooking.setUser(user);
        cabbooking.setDriver(driver);
        cabbooking.setStatus(Status.Booked);

        return cabbookingrepo.save(cabbooking);
    }

    private void assertOwnerOrAdmin(CabBooking c, String requesterEmail, boolean isAdmin) {
        if (isAdmin) {
            return;
        }
        if (c.getUser() == null || !c.getUser().getEmail().equals(requesterEmail)) {
            throw new CabBookingException("You are not authorized to access this booking");
        }
    }

    @Override
    @Transactional
    public CabBooking updateCabBooking(Integer cabBookingId, CabBooking cabbooking, String requesterEmail,
            boolean isAdmin) {
        if (cabbooking == null) {
            throw new CabBookingException("Cab object is null");
        }
        CabBooking c = cabbookingrepo.findById(cabBookingId)
                .orElseThrow(() -> new CabBookingException("enter valid cab booking id"));
        assertOwnerOrAdmin(c, requesterEmail, isAdmin);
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
        c.setBill(farePricingService.price(c.getCarType(), cabbooking.getDistanceInKm(),
                driver.getCar().getPerKmRate()));
        return cabbookingrepo.save(c);
    }

    @Override
    @Transactional
    public String cancelCabBooking(Integer cabBookingId, String requesterEmail, boolean isAdmin) {
        CabBooking c = cabbookingrepo.findById(cabBookingId)
                .orElseThrow(() -> new CabBookingException("enter valid cab id"));
        assertOwnerOrAdmin(c, requesterEmail, isAdmin);
        if (c.getStatus().equals(Status.Cancelled)) {
            throw new CabBookingException("cab is already Cancelled");
        }
        c.setStatus(Status.Cancelled);
        c.getDriver().setStatus(DriverStatus.Available);
        cabbookingrepo.save(c);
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
        if (c.getUser() == null || !c.getUser().getEmail().equals(email)) {
            throw new CabBookingException("You are not authorized to complete this booking");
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

        // The driver was marked Booked at insertCabBooking time; free them up
        // now that the ride is done.
        if (c.getDriver() != null) {
            c.getDriver().setStatus(DriverStatus.Available);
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
    public CabBooking getBookingById(Integer cabBookingId, String requesterEmail, boolean isAdmin) {
        CabBooking c = cabbookingrepo.findById(cabBookingId)
                .orElseThrow(() -> new CabBookingException("Booking not found with ID: " + cabBookingId));
        assertOwnerOrAdmin(c, requesterEmail, isAdmin);
        return c;
    }
}
