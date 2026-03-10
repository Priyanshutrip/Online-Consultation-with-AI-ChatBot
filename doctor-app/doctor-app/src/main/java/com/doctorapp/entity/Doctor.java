package com.doctorapp.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "doctors")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Doctor {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(unique = true, nullable = false)
    private String email;
    
    @Column(nullable = false)
    private String passwordHash;
    
    @Column(nullable = false)
    private String fullName;
    
    private String phone;
    
    @Column(nullable = false)
    private String specialty;  // e.g., Cardiology, Dermatology
    
    private String qualification;  // e.g., MBBS, MD
    
    private Integer experienceYears;
    
    @Column(columnDefinition = "TEXT")
    private String bio;
    
    private Double rating = 0.0;
    
    private Integer totalConsultations = 0;
    
    private Boolean isAvailable = true;
    
    @CreationTimestamp
    private LocalDateTime createdAt;
    
    @UpdateTimestamp
    private LocalDateTime updatedAt;
}