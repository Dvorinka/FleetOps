package com.fleetops.service;

import com.fleetops.model.AssetStatus;
import com.fleetops.model.ReservationStatus;
import com.fleetops.repository.AssetRepository;
import com.fleetops.repository.ReservationRepository;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@Service
@Transactional(readOnly = true)
public class ReportsService {

    private final AssetRepository assetRepository;
    private final ReservationRepository reservationRepository;

    public ReportsService(AssetRepository assetRepository, ReservationRepository reservationRepository) {
        this.assetRepository = assetRepository;
        this.reservationRepository = reservationRepository;
    }

    public Map<String, Object> getStats(String period) {
        Map<String, Object> stats = new HashMap<>();
        
        long totalAssets = assetRepository.count();
        long activeReservations = reservationRepository.findByStatus(ReservationStatus.APPROVED).size();
        long pendingApprovals = reservationRepository.findByStatus(ReservationStatus.PENDING).size();
        long maintenanceDue = assetRepository.findByStatus(AssetStatus.MAINTENANCE).size();
        
        stats.put("totalAssets", totalAssets);
        stats.put("activeReservations", activeReservations);
        stats.put("pendingApprovals", pendingApprovals);
        stats.put("maintenanceDue", maintenanceDue);
        
        return stats;
    }

    public Map<String, Object> getUtilization(String period) {
        Map<String, Object> utilization = new HashMap<>();
        
        long totalAssets = assetRepository.count();
        long reservedAssets = assetRepository.findByStatus(AssetStatus.RESERVED).size();
        long inUseAssets = assetRepository.findByStatus(AssetStatus.IN_USE).size();
        
        double utilizationRate = totalAssets > 0 
            ? ((double)(reservedAssets + inUseAssets) / totalAssets) * 100 
            : 0;
        
        utilization.put("period", period);
        utilization.put("averageUtilization", Math.round(utilizationRate * 10.0) / 10.0);
        utilization.put("totalAssets", totalAssets);
        utilization.put("reservedAssets", reservedAssets);
        utilization.put("inUseAssets", inUseAssets);
        utilization.put("availableAssets", assetRepository.findByStatus(AssetStatus.AVAILABLE).size());
        
        return utilization;
    }
}
