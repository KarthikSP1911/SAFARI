package com.safari.service;

import com.safari.entity.Card;

public interface PaymentProcessingService {
    boolean validateCard(String cardNo, String pin);

    void processPayment(String cardNo, Double amount);

    void refundPayment(String cardNo, Double amount);
}
