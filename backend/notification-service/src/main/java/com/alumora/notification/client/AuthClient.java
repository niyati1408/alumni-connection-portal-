package com.alumora.notification.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

/** Resolves a userId to an email address — Connection/Chat/Community/Event services only know the userId. */
@FeignClient(name = "AUTH-SERVICE", path = "/internal/auth")
public interface AuthClient {

    @GetMapping("/users/{userId}")
    InternalUserResponse getUser(@PathVariable("userId") Long userId);

    record InternalUserResponse(Long id, String email, String fullName, boolean emailVerified) {}
}
