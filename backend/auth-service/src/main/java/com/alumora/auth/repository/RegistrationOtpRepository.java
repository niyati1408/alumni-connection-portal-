package com.alumora.auth.repository;

import com.alumora.auth.entity.RegistrationOtp;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

public interface RegistrationOtpRepository extends JpaRepository<RegistrationOtp, Long> {

    Optional<RegistrationOtp> findTopByEmailAndUsedFalseOrderByCreatedAtDesc(String email);

    @Transactional
    void deleteAllByEmail(String email);
}
