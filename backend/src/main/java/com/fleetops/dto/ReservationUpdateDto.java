package com.fleetops.dto;

import java.time.LocalDateTime;

public class ReservationUpdateDto {
    
    private Long assetId;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private String purpose;

    public ReservationUpdateDto() {}

    public Long getAssetId() { return assetId; }
    public void setAssetId(Long assetId) { this.assetId = assetId; }
    
    public LocalDateTime getStartTime() { return startTime; }
    public void setStartTime(LocalDateTime startTime) { this.startTime = startTime; }
    
    public LocalDateTime getEndTime() { return endTime; }
    public void setEndTime(LocalDateTime endTime) { this.endTime = endTime; }
    
    public String getPurpose() { return purpose; }
    public void setPurpose(String purpose) { this.purpose = purpose; }
}
