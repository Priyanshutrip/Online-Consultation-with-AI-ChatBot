package com.doctorapp.repository;

import com.doctorapp.entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {
    List<Booking> findByPatientIdOrderByScheduledDateDesc(Long patientId);
    List<Booking> findByDoctorIdOrderByScheduledDateDesc(Long doctorId);
    List<Booking> findByDoctorIdAndScheduledDate(Long doctorId, LocalDate date);
    
    // Check if slot is already booked
    boolean existsByDoctorIdAndScheduledDateAndScheduledTimeAndStatus(
        Long doctorId, LocalDate date, LocalTime time, Booking.BookingStatus status);
}