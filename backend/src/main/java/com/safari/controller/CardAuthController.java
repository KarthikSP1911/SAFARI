package com.safari.controller;

import com.safari.service.PaymentProcessingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/card")
public class CardAuthController {

    @Autowired
    private PaymentProcessingService paymentService;

    @PostMapping("/auth")
    public ResponseEntity<String> authenticateCard(@RequestParam String cardNo, @RequestParam String pin) {
        boolean isValid = paymentService.validateCard(cardNo, pin);
        if (isValid) {
            return ResponseEntity.ok("Card authenticated successfully");
        } else {
            return ResponseEntity.status(401).body("Invalid card or PIN");
        }
    }
}
