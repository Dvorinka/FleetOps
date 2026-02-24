package com.fleetops.repository;

import com.fleetops.model.Asset;
import com.fleetops.model.AssetStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface AssetRepository extends JpaRepository<Asset, Long> {
    Optional<Asset> findByLicensePlate(String licensePlate);
    boolean existsByLicensePlate(String licensePlate);
    List<Asset> findByStatus(AssetStatus status);
    List<Asset> findByType(String type);
    
    @Query("SELECT a FROM Asset a WHERE a.status = 'AVAILABLE' AND a.id NOT IN " +
           "(SELECT r.asset.id FROM Reservation r WHERE r.status IN ('APPROVED', 'PENDING') AND " +
           "((r.startTime <= :endTime AND r.endTime >= :startTime)))")
    List<Asset> findAvailableAssets(LocalDateTime startTime, LocalDateTime endTime);
}
