package com.progresshub.auth.dto;

import java.util.UUID;

public class LoginResponse {

    private UUID id;
    private String name;
    private String email;
    private String token;

    public LoginResponse() {
    }

    public LoginResponse(
            UUID id,
            String name,
            String email,
            String token
    ) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.token = token;
    }

    public UUID getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }

    public String getToken() {
        return token;
    }
}