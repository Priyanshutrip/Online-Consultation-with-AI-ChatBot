package com.doctorapp.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DoctorResponse {
    private Long id;
    private String fullName;
    private String specialty;
    private String qualification;
    private Integer experienceYears;
    private String bio;
    private Double rating;
    private Integer totalConsultations;
    private Boolean isAvailable;
}