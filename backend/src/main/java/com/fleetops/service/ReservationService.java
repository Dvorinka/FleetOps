package com.fleetops.service;

import com.fleetops.exception.BusinessException;
import com.fleetops.exception.ResourceNotFoundException;
import com.fleetops.model.*;
import com.fleetops.repository.ReservationRepository;
import com.fleetops.repository.AssetRepository;
import com.fleetops.repository.UserRepository;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class ReservationService {

    private final ReservationRepository reservationRepository;
    private final AssetRepository assetRepository;
    private final UserRepository userRepository;

    public ReservationService(ReservationRepository reservationRepository,
                             AssetRepository assetRepository,
                             UserRepository userRepository) {
        this.reservationRepository = reservationRepository;
        this.assetRepository = assetRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<Reservation> getAllReservations() {
        return reservationRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Optional<Reservation> getReservationById(Long id) {
        return reservationRepository.findById(id);
    }

    public Reservation createReservation(Reservation reservation, Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        Asset asset = assetRepository.findById(reservation.getAsset().getId())
            .orElseThrow(() -> new ResourceNotFoundException("Asset", "id", reservation.getAsset().getId()));

        if (asset.getStatus() != AssetStatus.AVAILABLE) {
            throw new BusinessException("Asset is not available");
        }

        List<Reservation> conflictingReservations = reservationRepository.findConflictingReservations(
            asset.getId(),
            reservation.getStartTime(),
            reservation.getEndTime()
        );

        if (!conflictingReservations.isEmpty()) {
            throw new BusinessException("Asset is already reserved for this time period");
        }

        reservation.setUser(user);
        reservation.setAsset(asset);
        reservation.setStatus(ReservationStatus.PENDING);

        return reservationRepository.save(reservation);
    }

    public Reservation approveReservation(Long reservationId, Long managerId) {
        Reservation reservation = reservationRepository.findById(reservationId)
            .orElseThrow(() -> new ResourceNotFoundException("Reservation", "id", reservationId));

        User manager = userRepository.findById(managerId)
            .orElseThrow(() -> new ResourceNotFoundException("User", "id", managerId));

        if (reservation.getStatus() != ReservationStatus.PENDING) {
            throw new BusinessException("Reservation is not pending");
        }

        reservation.setStatus(ReservationStatus.APPROVED);
        reservation.setApprovedBy(manager);
        reservation.setApprovedAt(LocalDateTime.now());

        Asset asset = reservation.getAsset();
        asset.setStatus(AssetStatus.RESERVED);
        assetRepository.save(asset);

        return reservationRepository.save(reservation);
    }

    public Reservation rejectReservation(Long reservationId, Long managerId) {
        Reservation reservation = reservationRepository.findById(reservationId)
            .orElseThrow(() -> new ResourceNotFoundException("Reservation", "id", reservationId));

        User manager = userRepository.findById(managerId)
            .orElseThrow(() -> new ResourceNotFoundException("User", "id", managerId));

        if (reservation.getStatus() != ReservationStatus.PENDING) {
            throw new BusinessException("Reservation is not pending");
        }

        reservation.setStatus(ReservationStatus.REJECTED);
        reservation.setApprovedBy(manager);
        reservation.setApprovedAt(LocalDateTime.now());

        return reservationRepository.save(reservation);
    }

    public Reservation cancelReservation(Long reservationId, Long userId) {
        Reservation reservation = reservationRepository.findById(reservationId)
            .orElseThrow(() -> new ResourceNotFoundException("Reservation", "id", reservationId));

        if (!reservation.getUser().getId().equals(userId)) {
            throw new BusinessException("You can only cancel your own reservations");
        }

        if (reservation.getStatus() == ReservationStatus.COMPLETED || 
            reservation.getStatus() == ReservationStatus.CANCELLED) {
            throw new BusinessException("Cannot cancel this reservation");
        }

        ReservationStatus previousStatus = reservation.getStatus();
        reservation.setStatus(ReservationStatus.CANCELLED);

        if (previousStatus == ReservationStatus.APPROVED) {
            Asset asset = reservation.getAsset();
            asset.setStatus(AssetStatus.AVAILABLE);
            assetRepository.save(asset);
        }

        return reservationRepository.save(reservation);
    }

    @Transactional(readOnly = true)
    public List<Reservation> getReservationsByUser(Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
        return reservationRepository.findByUser(user);
    }

    @Transactional(readOnly = true)
    public List<Reservation> getPendingReservations() {
        return reservationRepository.findPendingReservations();
    }

    @Transactional(readOnly = true)
    public List<Reservation> getActiveReservationsByUser(Long userId) {
        return reservationRepository.findActiveReservationsByUser(userId, LocalDateTime.now());
    }

    public Reservation updateReservation(Long id, Reservation reservationDetails) {
        Reservation reservation = reservationRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Reservation", "id", id));

        reservation.setStartTime(reservationDetails.getStartTime());
        reservation.setEndTime(reservationDetails.getEndTime());
        reservation.setPurpose(reservationDetails.getPurpose());

        if (!reservation.getAsset().getId().equals(reservationDetails.getAsset().getId())) {
            Asset newAsset = assetRepository.findById(reservationDetails.getAsset().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Asset", "id", reservationDetails.getAsset().getId()));

            if (newAsset.getStatus() != AssetStatus.AVAILABLE) {
                throw new BusinessException("Asset is not available");
            }

            List<Reservation> conflictingReservations = reservationRepository.findConflictingReservations(
                newAsset.getId(),
                reservation.getStartTime(),
                reservation.getEndTime()
            );

            if (!conflictingReservations.isEmpty()) {
                throw new BusinessException("Asset is already reserved for this time period");
            }

            if (reservation.getStatus() == ReservationStatus.APPROVED) {
                Asset oldAsset = reservation.getAsset();
                oldAsset.setStatus(AssetStatus.AVAILABLE);
                assetRepository.save(oldAsset);
            }

            reservation.setAsset(newAsset);

            if (reservation.getStatus() == ReservationStatus.APPROVED) {
                newAsset.setStatus(AssetStatus.RESERVED);
                assetRepository.save(newAsset);
            }
        } else {
            List<Reservation> conflictingReservations = reservationRepository.findConflictingReservationsExcluding(
                reservation.getAsset().getId(),
                reservation.getStartTime(),
                reservation.getEndTime(),
                id
            );

            if (!conflictingReservations.isEmpty()) {
                throw new BusinessException("Asset is already reserved for this time period");
            }
        }

        return reservationRepository.save(reservation);
    }
}
