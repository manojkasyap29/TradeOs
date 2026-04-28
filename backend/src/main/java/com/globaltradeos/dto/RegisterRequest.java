package com.globaltradeos.dto;

import lombok.Data;

@Data
public class RegisterRequest {
    private String username;
    private String password;
    private String phoneNumber;
    private String addressStreet;
    private String addressCity;
    private String addressState;
    private Integer countryId;
    private Integer portId;
}
