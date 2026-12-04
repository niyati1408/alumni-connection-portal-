package com.alumora.auth.exception;

public class AccountInactiveException extends RuntimeException {
    public AccountInactiveException() {
        super("This account has been deactivated");
    }
}
