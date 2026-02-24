package com.fleetops.dto;

import com.fleetops.model.Asset;
import com.fleetops.model.AssetStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.format.DateTimeFormatter;

public class AssetDto {
    
    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");
    
    private Long id;
    private String name;
    private String type;
    private String description;
    private String licensePlate;
    private AssetStatus status;
    private String createdAt;
    private String updatedAt;

    public AssetDto() {}

    public static AssetDto fromEntity(Asset asset) {
        if (asset == null) return null;
        AssetDto dto = new AssetDto();
        dto.setId(asset.getId());
        dto.setName(asset.getName());
        dto.setType(asset.getType());
        dto.setDescription(asset.getDescription());
        dto.setLicensePlate(asset.getLicensePlate());
        dto.setStatus(asset.getStatus());
        if (asset.getCreatedAt() != null) {
            dto.setCreatedAt(asset.getCreatedAt().format(FORMATTER));
        }
        if (asset.getUpdatedAt() != null) {
            dto.setUpdatedAt(asset.getUpdatedAt().format(FORMATTER));
        }
        return dto;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    
    public String getLicensePlate() { return licensePlate; }
    public void setLicensePlate(String licensePlate) { this.licensePlate = licensePlate; }
    
    public AssetStatus getStatus() { return status; }
    public void setStatus(AssetStatus status) { this.status = status; }
    
    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
    
    public String getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(String updatedAt) { this.updatedAt = updatedAt; }
}
