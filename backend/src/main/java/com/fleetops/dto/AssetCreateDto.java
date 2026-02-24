package com.fleetops.dto;

import com.fleetops.model.AssetStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class AssetCreateDto {
    
    @NotBlank(message = "Asset name is required")
    private String name;
    
    @NotBlank(message = "Asset type is required")
    private String type;
    
    private String description;
    
    @NotBlank(message = "License plate is required")
    private String licensePlate;
    
    @NotNull(message = "Status is required")
    private AssetStatus status = AssetStatus.AVAILABLE;

    public AssetCreateDto() {}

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
}
