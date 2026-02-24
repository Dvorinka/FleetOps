package com.fleetops.controller;

import com.fleetops.dto.ReservationCreateDto;
import com.fleetops.dto.ReservationDto;
import com.fleetops.dto.ReservationUpdateDto;
import com.fleetops.model.Asset;
import com.fleetops.model.Reservation;
import com.fleetops.model.User;
import com.fleetops.service.AssetService;
import com.fleetops.service.ReservationService;
import com.fleetops.service.UserDetailsServiceImpl;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reservations")
@CrossOrigin(origins = "http://localhost:5173")
public class ReservationController {

    private final ReservationService reservationService;
    private final UserDetailsServiceImpl userDetailsService;
    private final AssetService assetService;

    public ReservationController(ReservationService reservationService, 
                                 UserDetailsServiceImpl userDetailsService,
                                 AssetService assetService) {
        this.reservationService = reservationService;
        this.userDetailsService = userDetailsService;
        this.assetService = assetService;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<List<ReservationDto>> getAllReservations() {
        List<ReservationDto> reservations = reservationService.getAllReservations().stream()
            .map(ReservationDto::fromEntity)
            .toList();
        return ResponseEntity.ok(reservations);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'EMPLOYEE')")
    public ResponseEntity<ReservationDto> getReservationById(@PathVariable Long id) {
        return reservationService.getReservationById(id)
            .map(ReservationDto::fromEntity)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'EMPLOYEE')")
    public ResponseEntity<ReservationDto> createReservation(@Valid @RequestBody ReservationCreateDto reservationDto,
                                                           Authentication authentication) {
        String username = authentication.getName();
        User user = userDetailsService.findByUsername(username)
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        Asset asset = assetService.getAssetById(reservationDto.getAssetId())
            .orElseThrow(() -> new RuntimeException("Asset not found"));
        
        Reservation reservation = new Reservation();
        reservation.setAsset(asset);
        reservation.setStartTime(reservationDto.getStartTime());
        reservation.setEndTime(reservationDto.getEndTime());
        reservation.setPurpose(reservationDto.getPurpose());
        
        Reservation createdReservation = reservationService.createReservation(reservation, user.getId());
        return new ResponseEntity<>(ReservationDto.fromEntity(createdReservation), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'EMPLOYEE')")
    public ResponseEntity<ReservationDto> updateReservation(@PathVariable Long id,
                                                           @Valid @RequestBody ReservationUpdateDto reservationDto,
                                                           Authentication authentication) {
        Reservation reservationDetails = new Reservation();
        
        if (reservationDto.getAssetId() != null) {
            Asset asset = assetService.getAssetById(reservationDto.getAssetId())
                .orElseThrow(() -> new RuntimeException("Asset not found"));
            reservationDetails.setAsset(asset);
        }
        reservationDetails.setStartTime(reservationDto.getStartTime());
        reservationDetails.setEndTime(reservationDto.getEndTime());
        reservationDetails.setPurpose(reservationDto.getPurpose());
        
        Reservation updatedReservation = reservationService.updateReservation(id, reservationDetails);
        return ResponseEntity.ok(ReservationDto.fromEntity(updatedReservation));
    }

    @PutMapping("/{id}/approve")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<ReservationDto> approveReservation(@PathVariable Long id,
                                                            Authentication authentication) {
        String username = authentication.getName();
        User manager = userDetailsService.findByUsername(username)
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        Reservation approvedReservation = reservationService.approveReservation(id, manager.getId());
        return ResponseEntity.ok(ReservationDto.fromEntity(approvedReservation));
    }

    @PutMapping("/{id}/reject")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<ReservationDto> rejectReservation(@PathVariable Long id,
                                                           Authentication authentication) {
        String username = authentication.getName();
        User manager = userDetailsService.findByUsername(username)
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        Reservation rejectedReservation = reservationService.rejectReservation(id, manager.getId());
        return ResponseEntity.ok(ReservationDto.fromEntity(rejectedReservation));
    }

    @PutMapping("/{id}/cancel")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'EMPLOYEE')")
    public ResponseEntity<ReservationDto> cancelReservation(@PathVariable Long id,
                                                           Authentication authentication) {
        String username = authentication.getName();
        User user = userDetailsService.findByUsername(username)
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        Reservation cancelledReservation = reservationService.cancelReservation(id, user.getId());
        return ResponseEntity.ok(ReservationDto.fromEntity(cancelledReservation));
    }

    @GetMapping("/user/{userId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER') or #userId == authentication.principal")
    public ResponseEntity<List<ReservationDto>> getReservationsByUser(@PathVariable Long userId) {
        List<ReservationDto> reservations = reservationService.getReservationsByUser(userId).stream()
            .map(ReservationDto::fromEntity)
            .toList();
        return ResponseEntity.ok(reservations);
    }

    @GetMapping("/pending")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<List<ReservationDto>> getPendingReservations() {
        List<ReservationDto> pendingReservations = reservationService.getPendingReservations().stream()
            .map(ReservationDto::fromEntity)
            .toList();
        return ResponseEntity.ok(pendingReservations);
    }

    @GetMapping("/active/user/{userId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER') or #userId == authentication.principal")
    public ResponseEntity<List<ReservationDto>> getActiveReservationsByUser(@PathVariable Long userId) {
        List<ReservationDto> activeReservations = reservationService.getActiveReservationsByUser(userId).stream()
            .map(ReservationDto::fromEntity)
            .toList();
        return ResponseEntity.ok(activeReservations);
    }
}
