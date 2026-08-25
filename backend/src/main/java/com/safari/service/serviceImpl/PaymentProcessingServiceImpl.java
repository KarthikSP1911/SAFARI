package com.safari.service.serviceImpl;

import com.safari.entity.Card;
import com.safari.entity.CardTransaction;
import com.safari.repository.CardRepository;
import com.safari.service.PaymentProcessingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
public class PaymentProcessingServiceImpl implements PaymentProcessingService {

    @Autowired
    private CardRepository cardRepository;

    @Override
    public boolean validateCard(String cardNo, String pin) {
        java.util.Optional<Card> cardOpt = cardRepository.findByCardNo(cardNo);
        if (cardOpt.isPresent()) {
            Card card = cardOpt.get();
            return card.getPinHash().equals(pin) && "ACTIVE".equals(card.getStatus());
        }
        return false;
    }

    @Override
    @Transactional
    public void processPayment(String cardNo, Double amount) {
        Card card = cardRepository.findByCardNo(cardNo)
                .orElseThrow(() -> new RuntimeException("Card not found"));

        if (card.getBalance() < amount) {
            throw new RuntimeException("Insufficient card balance");
        }

        card.setBalance(card.getBalance() - amount);

        CardTransaction transaction = new CardTransaction();
        transaction.setAmount(amount);
        transaction.setTransactionDate(LocalDateTime.now());
        transaction.setTransactionType("DEBIT");

        card.getTransactions().add(transaction);
        cardRepository.save(card);
    }

    @Override
    @Transactional
    public void refundPayment(String cardNo, Double amount) {
        Card card = cardRepository.findByCardNo(cardNo)
                .orElseThrow(() -> new RuntimeException("Card not found"));

        card.setBalance(card.getBalance() + amount);

        CardTransaction transaction = new CardTransaction();
        transaction.setAmount(amount);
        transaction.setTransactionDate(LocalDateTime.now());
        transaction.setTransactionType("CREDIT");

        card.getTransactions().add(transaction);
        cardRepository.save(card);
    }
}
