package com.fleetops.repository;

import com.fleetops.model.Reservation;
import com.fleetops.model.ReservationStatus;
import com.fleetops.model.User;
import com.fleetops.model.Asset;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface ReservationRepository extends JpaRepository<Reservation, Long> {
    List<Reservation> findByUser(User user);
    List<Reservation> findByAsset(Asset asset);
    List<Reservation> findByStatus(ReservationStatus status);
    
    @Query("SELECT r FROM Reservation r WHERE r.asset.id = :assetId AND " +
           "r.status IN ('APPROVED', 'PENDING') AND " +
           "((r.startTime <= :endTime AND r.endTime >= :startTime))")
    List<Reservation> findConflictingReservations(
        @Param("assetId") Long assetId,
        @Param("startTime") LocalDateTime startTime,
        @Param("endTime") LocalDateTime endTime
    );
    
    @Query("SELECT r FROM Reservation r WHERE r.asset.id = :assetId AND " +
           "r.status IN ('APPROVED', 'PENDING') AND " +
           "((r.startTime <= :endTime AND r.endTime >= :startTime)) AND " +
           "r.id != :reservationId")
    List<Reservation> findConflictingReservationsExcluding(
        @Param("assetId") Long assetId,
        @Param("startTime") LocalDateTime startTime,
        @Param("endTime") LocalDateTime endTime,
        @Param("reservationId") Long reservationId
    );
    
    @Query("SELECT r FROM Reservation r WHERE r.status = 'PENDING' ORDER BY r.createdAt ASC")
    List<Reservation> findPendingReservations();
    
    @Query("SELECT r FROM Reservation r WHERE r.user.id = :userId AND " +
           "r.status IN ('PENDING', 'APPROVED') AND r.endTime >= :currentTime")
    List<Reservation> findActiveReservationsByUser(
        @Param("userId") Long userId,
        @Param("currentTime") LocalDateTime currentTime
    );
}
