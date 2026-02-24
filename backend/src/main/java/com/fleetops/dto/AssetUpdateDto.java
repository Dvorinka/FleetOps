package com.fleetops.dto;

import com.fleetops.model.AssetStatus;

public class AssetUpdateDto {
    
    private String name;
    private String type;
    private String description;
    private String licensePlate;
    private AssetStatus status;

    public AssetUpdateDto() {}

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
