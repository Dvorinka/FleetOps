package com.fleetops.controller;

import com.fleetops.dto.AssetCreateDto;
import com.fleetops.dto.AssetDto;
import com.fleetops.dto.AssetUpdateDto;
import com.fleetops.model.Asset;
import com.fleetops.model.AssetStatus;
import com.fleetops.service.AssetService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/assets")
@CrossOrigin(origins = "http://localhost:5173")
public class AssetController {

    private final AssetService assetService;

    public AssetController(AssetService assetService) {
        this.assetService = assetService;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'EMPLOYEE')")
    public ResponseEntity<List<AssetDto>> getAllAssets() {
        List<AssetDto> assets = assetService.getAllAssets().stream()
            .map(AssetDto::fromEntity)
            .toList();
        return ResponseEntity.ok(assets);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'EMPLOYEE')")
    public ResponseEntity<AssetDto> getAssetById(@PathVariable Long id) {
        return assetService.getAssetById(id)
            .map(AssetDto::fromEntity)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<AssetDto> createAsset(@Valid @RequestBody AssetCreateDto assetDto) {
        Asset asset = new Asset();
        asset.setName(assetDto.getName());
        asset.setType(assetDto.getType());
        asset.setDescription(assetDto.getDescription());
        asset.setLicensePlate(assetDto.getLicensePlate());
        asset.setStatus(assetDto.getStatus());
        
        Asset createdAsset = assetService.createAsset(asset);
        return new ResponseEntity<>(AssetDto.fromEntity(createdAsset), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<AssetDto> updateAsset(@PathVariable Long id, @Valid @RequestBody AssetUpdateDto assetDto) {
        Asset assetDetails = new Asset();
        assetDetails.setName(assetDto.getName());
        assetDetails.setType(assetDto.getType());
        assetDetails.setDescription(assetDto.getDescription());
        assetDetails.setLicensePlate(assetDto.getLicensePlate());
        assetDetails.setStatus(assetDto.getStatus());
        
        Asset updatedAsset = assetService.updateAsset(id, assetDetails);
        return ResponseEntity.ok(AssetDto.fromEntity(updatedAsset));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteAsset(@PathVariable Long id) {
        assetService.deleteAsset(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/available")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'EMPLOYEE')")
    public ResponseEntity<List<AssetDto>> getAvailableAssets(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startTime,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endTime) {
        List<AssetDto> assets = assetService.getAvailableAssets(startTime, endTime).stream()
            .map(AssetDto::fromEntity)
            .toList();
        return ResponseEntity.ok(assets);
    }

    @GetMapping("/status/{status}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'EMPLOYEE')")
    public ResponseEntity<List<AssetDto>> getAssetsByStatus(@PathVariable AssetStatus status) {
        List<AssetDto> assets = assetService.getAssetsByStatus(status).stream()
            .map(AssetDto::fromEntity)
            .toList();
        return ResponseEntity.ok(assets);
    }

    @GetMapping("/type/{type}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'EMPLOYEE')")
    public ResponseEntity<List<AssetDto>> getAssetsByType(@PathVariable String type) {
        List<AssetDto> assets = assetService.getAssetsByType(type).stream()
            .map(AssetDto::fromEntity)
            .toList();
        return ResponseEntity.ok(assets);
    }
}
