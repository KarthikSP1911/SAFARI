package com.safari.controller;

import com.safari.service.PaymentProcessingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/payment")
public class PaymentApiController {

    @Autowired
    private PaymentProcessingService paymentService;

    @PostMapping("/process")
    public ResponseEntity<String> processPayment(@RequestParam String cardNo, @RequestParam Double amount) {
        paymentService.processPayment(cardNo, amount);
        return ResponseEntity.ok("Payment processed successfully");
    }

    @PostMapping("/validate")
    public ResponseEntity<Boolean> validateCard(@RequestParam String cardNo, @RequestParam String pin) {
        boolean isValid = paymentService.validateCard(cardNo, pin);
        return ResponseEntity.ok(isValid);
    }
}
