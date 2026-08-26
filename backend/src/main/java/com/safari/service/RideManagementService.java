package com.safari.service;

import com.safari.entity.CabBooking;

import java.util.List;

public interface RideManagementService {

    public CabBooking insertCabBooking(CabBooking cabbooking, String email);

    public CabBooking updateCabBooking(Integer cabBookingId, CabBooking cabbooking, String requesterEmail,
            boolean isAdmin);

    public String cancelCabBooking(Integer cabBookingId, String requesterEmail, boolean isAdmin);

    public List<CabBooking> viewAllTrips(String email);

    public CabBooking completeTrip(Integer cabBookingId, String email);

    public List<CabBooking> viewAllBookendCab();

    public CabBooking getBookingById(Integer cabBookingId, String requesterEmail, boolean isAdmin);
}
