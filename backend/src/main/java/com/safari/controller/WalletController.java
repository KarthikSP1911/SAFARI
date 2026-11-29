package com.safari.controller;

import com.safari.entity.Users;
import com.safari.exceptions.UsersException;
import com.safari.service.UserService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestBody;

import com.safari.entity.Wallet;
import com.safari.exceptions.WalletException;
import com.safari.service.WalletServices;

@RestController
@RequestMapping("/wallet")
public class WalletController {

    @Autowired
    private WalletServices wService;
    @Autowired
    private UserService userService;

    // http://localhost:8888/WALLET/addMoney?amount=900.0

    /**
     * Adds money to a user's wallet.
     *
     *
     * @param auth   The authentication object for the logged-in user
     * @param amount The amount of money to add.
     * @author Ankit choubey
     * @return The updated wallet.
     *
     */
    public static class AmountRequest {
        @NotNull(message = "Amount cannot be null")
        @Positive(message = "Amount must be positive")
        private Float amount;

        public Float getAmount() {
            return amount;
        }

        public void setAmount(Float amount) {
            this.amount = amount;
        }
    }

    @PostMapping("/add")
    public ResponseEntity<Wallet> addMoneyToWallet(Authentication auth, @Valid @RequestBody AmountRequest request) {
        Float amount = request.getAmount();
        if (auth == null)
            throw new UsersException("User not logged in");

        Users user = userService.getUserDetailsByEmail(auth.getName());
        Wallet wallet = user.getWallet();
        Wallet res = wService.addMoney(wallet.getWalletId(), amount);
        return new ResponseEntity<>(res, HttpStatus.ACCEPTED);

    }

    /**
     * Changes the status of a wallet.
     *
     * @param auth The authentication object for the logged-in user.
     * @author Ankit choubey
     * @return The updated wallet.
     */
    @PatchMapping("/changeStatus")
    public ResponseEntity<Wallet> changeStatus(Authentication auth) {
        Users user = userService.getUserDetailsByEmail(auth.getName());
        Wallet wallet = user.getWallet();
        Wallet res = wService.changeStatus(wallet.getWalletId());
        return new ResponseEntity<>(res, HttpStatus.ACCEPTED);
    }

    /**
     * Creates a wallet for a user.
     *
     * @param email The email of the user for whom to create the wallet.
     * @author Ankit choubey
     * @return The created wallet.
     */
    @PostMapping("/createWallet")
    public ResponseEntity<Wallet> createWallet(@RequestParam("email") String email) {
        Wallet res = wService.createWallet(email);
        return new ResponseEntity<>(res, HttpStatus.CREATED);
    }

    /**
     * Retrieves a wallet details using its id.
     *
     * @param wid Wallet id
     * @author Ankit choubey
     * @return The wallet details
     */
    @GetMapping("/getWallet/{wid}")
    public ResponseEntity<Wallet> getWallet(@PathVariable("wid") Integer wid, Authentication auth) {

        // Wallet ids are sequential, so without this check any user could read any
        // other user's balance and transaction history by guessing ids.
        boolean isAdmin = auth.getAuthorities().stream()
                .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
        if (!isAdmin) {
            Wallet own = userService.getUserDetailsByEmail(auth.getName()).getWallet();
            if (own == null || !own.getWalletId().equals(wid)) {
                throw new WalletException("You are not authorized to view this wallet");
            }
        }
        Wallet wallet = wService.getWallet(wid);
        return new ResponseEntity<>(wallet, HttpStatus.ACCEPTED);
    }

    /**
     * Retrieves the wallet details of the logged-in user.
     *
     * @param auth The authentication object for the logged-in user.
     * @return The wallet details of the logged-in user.
     * @author Ankit choubey
     */
    @GetMapping("/WalletDetails")
    public ResponseEntity<Wallet> getLoggedUserWallet(Authentication auth) {
        if (auth.getName() == null || auth.getName().isEmpty())
            throw new WalletException("User is not logged into the system");
        Wallet res = wService.getLoggedUserWallet(auth.getName());
        return new ResponseEntity<>(res, HttpStatus.ACCEPTED);
    }
}
