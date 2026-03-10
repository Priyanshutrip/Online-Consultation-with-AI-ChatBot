package com.doctorapp.service;

import com.doctorapp.dto.LoginRequest;
import com.doctorapp.dto.LoginResponse;
import com.doctorapp.dto.SignupRequest;
import com.doctorapp.entity.Doctor;
import com.doctorapp.entity.Patient;
import com.doctorapp.repository.DoctorRepository;
import com.doctorapp.repository.PatientRepository;
import com.doctorapp.security.JwtTokenProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {
    
    @Autowired
    private PatientRepository patientRepository;
    
    @Autowired
    private DoctorRepository doctorRepository;
    
    @Autowired
    private JwtTokenProvider jwtTokenProvider;
    
    @Autowired
    private PasswordEncoder passwordEncoder;
    
    public LoginResponse signupPatient(SignupRequest request) {
        // Check if email already exists
        if (patientRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already registered");
        }
        
        // Create new patient
        Patient patient = new Patient();
        patient.setEmail(request.getEmail());
        patient.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        patient.setFullName(request.getFullName());
        patient.setPhone(request.getPhone());
        patient.setAge(request.getAge());
        patient.setGender(request.getGender());
        
        Patient savedPatient = patientRepository.save(patient);
        
        // Generate JWT token
        String token = jwtTokenProvider.generateToken(request.getEmail(), "patient");
        
        return new LoginResponse(
            "Patient registered successfully",
            token,
            "patient",
            savedPatient.getId(),
            savedPatient.getFullName()
        );
    }
    
    public LoginResponse signupDoctor(SignupRequest request) {
        // Check if email already exists
        if (doctorRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already registered");
        }
        
        // Create new doctor
        Doctor doctor = new Doctor();
        doctor.setEmail(request.getEmail());
        doctor.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        doctor.setFullName(request.getFullName());
        doctor.setPhone(request.getPhone());
        doctor.setSpecialty(request.getSpecialty());
        doctor.setQualification(request.getQualification());
        doctor.setExperienceYears(request.getExperienceYears());
        doctor.setBio(request.getBio());
        
        Doctor savedDoctor = doctorRepository.save(doctor);
        
        // Generate JWT token
        String token = jwtTokenProvider.generateToken(request.getEmail(), "doctor");
        
        return new LoginResponse(
            "Doctor registered successfully",
            token,
            "doctor",
            savedDoctor.getId(),
            savedDoctor.getFullName()
        );
    }
    
    public LoginResponse loginPatient(LoginRequest request) {
        Patient patient = patientRepository.findByEmail(request.getEmail())
            .orElseThrow(() -> new RuntimeException("Patient not found"));
        
        if (!passwordEncoder.matches(request.getPassword(), patient.getPasswordHash())) {
            throw new RuntimeException("Invalid password");
        }
        
        String token = jwtTokenProvider.generateToken(request.getEmail(), "patient");
        
        return new LoginResponse(
            "Login successful",
            token,
            "patient",
            patient.getId(),
            patient.getFullName()
        );
    }
    
    public LoginResponse loginDoctor(LoginRequest request) {
        Doctor doctor = doctorRepository.findByEmail(request.getEmail())
            .orElseThrow(() -> new RuntimeException("Doctor not found"));
        
        if (!passwordEncoder.matches(request.getPassword(), doctor.getPasswordHash())) {
            throw new RuntimeException("Invalid password");
        }
        
        String token = jwtTokenProvider.generateToken(request.getEmail(), "doctor");
        
        return new LoginResponse(
            "Login successful",
            token,
            "doctor",
            doctor.getId(),
            doctor.getFullName()
        );
    }
}