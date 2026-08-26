package com.safari.controller;

import com.safari.service.PaymentProcessingService;
import jakarta.validation.constraints.NotBlank;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/card")
public class CardAuthController {

    @Autowired
    private PaymentProcessingService paymentService;

    public static class CardAuthRequest {
        @NotBlank
        private String cardNo;
        @NotBlank
        private String pin;

        public String getCardNo() {
            return cardNo;
        }

        public void setCardNo(String cardNo) {
            this.cardNo = cardNo;
        }

        public String getPin() {
            return pin;
        }

        public void setPin(String pin) {
            this.pin = pin;
        }
    }

    @PostMapping("/auth")
    public ResponseEntity<String> authenticateCard(@Validated @RequestBody CardAuthRequest request) {
        boolean isValid = paymentService.validateCard(request.getCardNo(), request.getPin());
        if (isValid) {
            return ResponseEntity.ok("Card authenticated successfully");
        } else {
            return ResponseEntity.status(401).body("Invalid card or PIN");
        }
    }
}
