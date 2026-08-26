package com.safari.entity;

import java.util.List;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonIgnore;

import java.time.LocalDateTime;
import java.util.ArrayList;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;

import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import jakarta.persistence.PrimaryKeyJoinColumn;
import jakarta.persistence.Version;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Entity
public class Wallet {

	@Id
	@GeneratedValue(strategy = GenerationType.AUTO)
	private Integer walletId;

	@DecimalMin("0.0")
	@NotNull(message = "Balance cannot be null")
	private Float balance;

	@Enumerated(EnumType.STRING)
	private WalletStatus status;

	// Optimistic lock: prevents lost updates when concurrent requests
	// (e.g. two payRideBill calls) read-modify-write the same balance.
	@Version
	private Long version;

	@OneToMany(cascade = CascadeType.ALL)
	@JoinColumn(name = "walletId")
	private List<Transactions> transactions = new ArrayList<>();

	@OneToOne
	@JsonIgnore
	private Users user;
}
