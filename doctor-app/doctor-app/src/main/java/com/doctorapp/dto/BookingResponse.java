package com.doctorapp.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class BookingResponse {
    private Long id;
    private Long patientId;
    private Long doctorId;
    private String doctorName;
    private String doctorSpecialty;
    private LocalDate scheduledDate;
    private LocalTime scheduledTime;
    private String status;
    private String notes;
}