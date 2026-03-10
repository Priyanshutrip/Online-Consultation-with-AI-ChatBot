package com.doctorapp.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.time.LocalTime;

@Entity
@Table(name = "doctor_availability")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class DoctorAvailability {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne
    @JoinColumn(name = "doctor_id", nullable = false)
    private Doctor doctor;
    
    @Column(nullable = false)
    private String dayOfWeek;  // Monday, Tuesday, etc.
    
    @Column(nullable = false)
    private LocalTime startTime;  // 09:00
    
    @Column(nullable = false)
    private LocalTime endTime;  // 17:00
    
    @Column(nullable = false)
    private Integer slotDuration = 30;  // minutes
    
    @CreationTimestamp
    private LocalDateTime createdAt;
}