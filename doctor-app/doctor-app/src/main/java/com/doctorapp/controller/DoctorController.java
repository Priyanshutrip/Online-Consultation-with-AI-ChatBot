package com.doctorapp.controller;

import com.doctorapp.dto.DoctorResponse;
import com.doctorapp.entity.Doctor;
import com.doctorapp.entity.DoctorAvailability;
import com.doctorapp.service.DoctorService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalTime;
import java.util.List;

@RestController
@RequestMapping("/doctors")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
public class DoctorController {
    
    @Autowired
    private DoctorService doctorService;
    
    @GetMapping
    public ResponseEntity<?> getAllDoctors() {
        try {
            List<DoctorResponse> doctors = doctorService.getAllDoctors();
            return ResponseEntity.ok(doctors);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ErrorResponse(e.getMessage()));
        }
    }
    
    @GetMapping("/{doctorId}")
    public ResponseEntity<?> getDoctorById(@PathVariable Long doctorId) {
        try {
            DoctorResponse doctor = doctorService.getDoctorById(doctorId);
            return ResponseEntity.ok(doctor);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ErrorResponse(e.getMessage()));
        }
    }
    
    @GetMapping("/specialty/{specialty}")
    public ResponseEntity<?> getDoctorsBySpecialty(@PathVariable String specialty) {
        try {
            List<DoctorResponse> doctors = doctorService.getDoctorsBySpecialty(specialty);
            return ResponseEntity.ok(doctors);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ErrorResponse(e.getMessage()));
        }
    }
    
    @PutMapping("/{doctorId}/profile")
    public ResponseEntity<?> updateProfile(@PathVariable Long doctorId, @RequestBody Doctor updatedDoctor) {
        try {
            DoctorResponse doctor = doctorService.updateDoctorProfile(doctorId, updatedDoctor);
            return ResponseEntity.ok(doctor);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ErrorResponse(e.getMessage()));
        }
    }
    
    @PostMapping("/{doctorId}/availability")
    public ResponseEntity<?> setAvailability(
            @PathVariable Long doctorId,
            @RequestParam String dayOfWeek,
            @RequestParam String startTime,
            @RequestParam String endTime,
            @RequestParam(defaultValue = "30") Integer slotDuration) {
        try {
            doctorService.setDoctorAvailability(
                doctorId,
                dayOfWeek,
                LocalTime.parse(startTime),
                LocalTime.parse(endTime),
                slotDuration
            );
            return ResponseEntity.ok(new SuccessResponse("Availability set successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ErrorResponse(e.getMessage()));
        }
    }
    
    @GetMapping("/{doctorId}/availability")
    public ResponseEntity<?> getAvailability(@PathVariable Long doctorId) {
        try {
            List<DoctorAvailability> availability = doctorService.getDoctorAvailability(doctorId);
            return ResponseEntity.ok(availability);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ErrorResponse(e.getMessage()));
        }
    }
    
    public static class ErrorResponse {
        public String error;
        
        public ErrorResponse(String error) {
            this.error = error;
        }
    }
    
    public static class SuccessResponse {
        public String message;
        
        public SuccessResponse(String message) {
            this.message = message;
        }
    }
}