package com.doctorapp.service;

import com.doctorapp.dto.DoctorResponse;
import com.doctorapp.entity.Doctor;
import com.doctorapp.entity.DoctorAvailability;
import com.doctorapp.repository.DoctorAvailabilityRepository;
import com.doctorapp.repository.DoctorRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.DayOfWeek;
import java.time.LocalTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class DoctorService {
    
    @Autowired
    private DoctorRepository doctorRepository;
    
    @Autowired
    private DoctorAvailabilityRepository availabilityRepository;
    
    public List<DoctorResponse> getAllDoctors() {
        List<Doctor> doctors = doctorRepository.findAll();
        return doctors.stream()
            .map(this::convertToDTO)
            .collect(Collectors.toList());
    }
    
    public List<DoctorResponse> getDoctorsBySpecialty(String specialty) {
        List<Doctor> doctors = doctorRepository.findBySpecialty(specialty);
        return doctors.stream()
            .map(this::convertToDTO)
            .collect(Collectors.toList());
    }
    
    public DoctorResponse getDoctorById(Long doctorId) {
        Doctor doctor = doctorRepository.findById(doctorId)
            .orElseThrow(() -> new RuntimeException("Doctor not found"));
        return convertToDTO(doctor);
    }
    
    public DoctorResponse updateDoctorProfile(Long doctorId, Doctor updatedDoctor) {
        Doctor doctor = doctorRepository.findById(doctorId)
            .orElseThrow(() -> new RuntimeException("Doctor not found"));
        
        if (updatedDoctor.getFullName() != null) doctor.setFullName(updatedDoctor.getFullName());
        if (updatedDoctor.getPhone() != null) doctor.setPhone(updatedDoctor.getPhone());
        if (updatedDoctor.getQualification() != null) doctor.setQualification(updatedDoctor.getQualification());
        if (updatedDoctor.getExperienceYears() != null) doctor.setExperienceYears(updatedDoctor.getExperienceYears());
        if (updatedDoctor.getBio() != null) doctor.setBio(updatedDoctor.getBio());
        
        Doctor saved = doctorRepository.save(doctor);
        return convertToDTO(saved);
    }
    
    public void setDoctorAvailability(Long doctorId, String dayOfWeek, LocalTime startTime, LocalTime endTime, Integer slotDuration) {
        Doctor doctor = doctorRepository.findById(doctorId)
            .orElseThrow(() -> new RuntimeException("Doctor not found"));
        
        DoctorAvailability availability = availabilityRepository
            .findByDoctorIdAndDayOfWeek(doctorId, dayOfWeek)
            .orElse(new DoctorAvailability());
        
        availability.setDoctor(doctor);
        availability.setDayOfWeek(dayOfWeek);
        availability.setStartTime(startTime);
        availability.setEndTime(endTime);
        availability.setSlotDuration(slotDuration);
        
        availabilityRepository.save(availability);
    }
    
    public List<DoctorAvailability> getDoctorAvailability(Long doctorId) {
        return availabilityRepository.findByDoctorId(doctorId);
    }
    
    private DoctorResponse convertToDTO(Doctor doctor) {
        return new DoctorResponse(
            doctor.getId(),
            doctor.getFullName(),
            doctor.getSpecialty(),
            doctor.getQualification(),
            doctor.getExperienceYears(),
            doctor.getBio(),
            doctor.getRating(),
            doctor.getTotalConsultations(),
            doctor.getIsAvailable()
        );
    }
}