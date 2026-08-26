package com.safari.controller;

import com.safari.service.PaymentProcessingService;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/payment")
public class PaymentApiController {

    @Autowired
    private PaymentProcessingService paymentService;

    public static class ProcessPaymentRequest {
        @NotBlank
        private String cardNo;
        @NotNull
        @Positive
        private Double amount;

        public String getCardNo() {
            return cardNo;
        }

        public void setCardNo(String cardNo) {
            this.cardNo = cardNo;
        }

        public Double getAmount() {
            return amount;
        }

        public void setAmount(Double amount) {
            this.amount = amount;
        }
    }

    public static class ValidateCardRequest {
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

    @PostMapping("/process")
    public ResponseEntity<String> processPayment(@Validated @RequestBody ProcessPaymentRequest request) {
        paymentService.processPayment(request.getCardNo(), request.getAmount());
        return ResponseEntity.ok("Payment processed successfully");
    }

    @PostMapping("/validate")
    public ResponseEntity<Boolean> validateCard(@Validated @RequestBody ValidateCardRequest request) {
        boolean isValid = paymentService.validateCard(request.getCardNo(), request.getPin());
        return ResponseEntity.ok(isValid);
    }
}
