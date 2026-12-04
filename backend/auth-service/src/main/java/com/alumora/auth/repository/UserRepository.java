package com.alumora.auth.repository;

import com.alumora.auth.entity.Role;
import com.alumora.auth.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
    long countByRoleAndActiveTrue(Role role);

    @Query("SELECT u.id FROM User u WHERE u.role = :role AND u.active = true")
    List<Long> findIdsByRoleAndActiveTrue(@Param("role") Role role);
}
