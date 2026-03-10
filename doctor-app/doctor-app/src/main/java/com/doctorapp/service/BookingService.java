package com.doctorapp.service;

import com.doctorapp.dto.BookingRequest;
import com.doctorapp.dto.BookingResponse;
import com.doctorapp.entity.Booking;
import com.doctorapp.entity.Doctor;
import com.doctorapp.entity.Patient;
import com.doctorapp.repository.BookingRepository;
import com.doctorapp.repository.DoctorRepository;
import com.doctorapp.repository.PatientRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class BookingService {
    
    @Autowired
    private BookingRepository bookingRepository;
    
    @Autowired
    private PatientRepository patientRepository;
    
    @Autowired
    private DoctorRepository doctorRepository;
    
    public BookingResponse createBooking(Long patientId, BookingRequest request) {
        // Get patient and doctor
        Patient patient = patientRepository.findById(patientId)
            .orElseThrow(() -> new RuntimeException("Patient not found"));
        
        Doctor doctor = doctorRepository.findById(request.getDoctorId())
            .orElseThrow(() -> new RuntimeException("Doctor not found"));
        
        // Check if slot is already booked
        boolean isBooked = bookingRepository.existsByDoctorIdAndScheduledDateAndScheduledTimeAndStatus(
            request.getDoctorId(),
            request.getScheduledDate(),
            request.getScheduledTime(),
            Booking.BookingStatus.CONFIRMED
        );
        
        if (isBooked) {
            throw new RuntimeException("This slot is already booked");
        }
        
        // Create booking
        Booking booking = new Booking();
        booking.setPatient(patient);
        booking.setDoctor(doctor);
        booking.setScheduledDate(request.getScheduledDate());
        booking.setScheduledTime(request.getScheduledTime());
        booking.setNotes(request.getNotes());
        booking.setStatus(Booking.BookingStatus.PENDING);
        
        Booking saved = bookingRepository.save(booking);
        
        return convertToDTO(saved);
    }
    
    public List<BookingResponse> getPatientBookings(Long patientId) {
        List<Booking> bookings = bookingRepository.findByPatientIdOrderByScheduledDateDesc(patientId);
        return bookings.stream()
            .map(this::convertToDTO)
            .collect(Collectors.toList());
    }
    
    public List<BookingResponse> getDoctorBookings(Long doctorId) {
        List<Booking> bookings = bookingRepository.findByDoctorIdOrderByScheduledDateDesc(doctorId);
        return bookings.stream()
            .map(this::convertToDTO)
            .collect(Collectors.toList());
    }
    
    public BookingResponse getBookingById(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
            .orElseThrow(() -> new RuntimeException("Booking not found"));
        return convertToDTO(booking);
    }
    
    public BookingResponse updateBookingStatus(Long bookingId, String status) {
        Booking booking = bookingRepository.findById(bookingId)
            .orElseThrow(() -> new RuntimeException("Booking not found"));
        
        try {
            booking.setStatus(Booking.BookingStatus.valueOf(status.toUpperCase()));
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Invalid booking status");
        }
        
        Booking updated = bookingRepository.save(booking);
        return convertToDTO(updated);
    }
    
    public void cancelBooking(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
            .orElseThrow(() -> new RuntimeException("Booking not found"));
        
        booking.setStatus(Booking.BookingStatus.CANCELLED);
        bookingRepository.save(booking);
    }
    
    private BookingResponse convertToDTO(Booking booking) {
        return new BookingResponse(
            booking.getId(),
            booking.getPatient().getId(),
            booking.getDoctor().getId(),
            booking.getDoctor().getFullName(),
            booking.getDoctor().getSpecialty(),
            booking.getScheduledDate(),
            booking.getScheduledTime(),
            booking.getStatus().toString(),
            booking.getNotes()
        );
    }
}