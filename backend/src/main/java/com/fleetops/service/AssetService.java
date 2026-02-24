package com.fleetops.service;

import com.fleetops.exception.BusinessException;
import com.fleetops.exception.DuplicateResourceException;
import com.fleetops.exception.ResourceNotFoundException;
import com.fleetops.model.Asset;
import com.fleetops.model.AssetStatus;
import com.fleetops.repository.AssetRepository;
import com.fleetops.repository.ReservationRepository;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class AssetService {

    private final AssetRepository assetRepository;
    private final ReservationRepository reservationRepository;

    public AssetService(AssetRepository assetRepository, 
                        ReservationRepository reservationRepository) {
        this.assetRepository = assetRepository;
        this.reservationRepository = reservationRepository;
    }

    @Transactional(readOnly = true)
    public List<Asset> getAllAssets() {
        return assetRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Optional<Asset> getAssetById(Long id) {
        return assetRepository.findById(id);
    }

    public Asset createAsset(Asset asset) {
        if (assetRepository.existsByLicensePlate(asset.getLicensePlate())) {
            throw new DuplicateResourceException("Asset", "license plate", asset.getLicensePlate());
        }
        return assetRepository.save(asset);
    }

    public Asset updateAsset(Long id, Asset assetDetails) {
        Asset asset = assetRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Asset", "id", id));

        asset.setName(assetDetails.getName());
        asset.setType(assetDetails.getType());
        asset.setDescription(assetDetails.getDescription());
        asset.setLicensePlate(assetDetails.getLicensePlate());
        asset.setStatus(assetDetails.getStatus());

        return assetRepository.save(asset);
    }

    public void deleteAsset(Long id) {
        Asset asset = assetRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Asset", "id", id));

        if (reservationRepository.findByAsset(asset).stream()
            .anyMatch(r -> r.getStatus().name().equals("APPROVED") || r.getStatus().name().equals("PENDING"))) {
            throw new BusinessException("Cannot delete asset with active reservations");
        }

        assetRepository.delete(asset);
    }

    @Transactional(readOnly = true)
    public List<Asset> getAvailableAssets(LocalDateTime startTime, LocalDateTime endTime) {
        return assetRepository.findAvailableAssets(startTime, endTime);
    }

    @Transactional(readOnly = true)
    public List<Asset> getAssetsByStatus(AssetStatus status) {
        return assetRepository.findByStatus(status);
    }

    @Transactional(readOnly = true)
    public List<Asset> getAssetsByType(String type) {
        return assetRepository.findByType(type);
    }
}
