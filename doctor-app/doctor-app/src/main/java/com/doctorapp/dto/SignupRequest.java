package com.doctorapp.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SignupRequest {
    private String email;
    private String password;
    private String fullName;
    private String phone;
    private Integer age;
    private String gender;
    
    // For doctors
    private String specialty;
    private String qualification;
    private Integer experienceYears;
    private String bio;
}