package com.fleetops.dto;

import com.fleetops.model.Reservation;
import com.fleetops.model.ReservationStatus;
import jakarta.validation.constraints.NotNull;

import java.time.format.DateTimeFormatter;

public class ReservationDto {
    
    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");
    
    private Long id;
    private UserSummaryDto user;
    private AssetDto asset;
    private String startTime;
    private String endTime;
    private ReservationStatus status;
    private String purpose;
    private UserSummaryDto approvedBy;
    private String approvedAt;
    private String createdAt;
    private String updatedAt;

    public ReservationDto() {}

    public static ReservationDto fromEntity(Reservation reservation) {
        if (reservation == null) return null;
        ReservationDto dto = new ReservationDto();
        dto.setId(reservation.getId());
        dto.setUser(UserSummaryDto.fromEntity(reservation.getUser()));
        dto.setAsset(AssetDto.fromEntity(reservation.getAsset()));
        if (reservation.getStartTime() != null) {
            dto.setStartTime(reservation.getStartTime().format(FORMATTER));
        }
        if (reservation.getEndTime() != null) {
            dto.setEndTime(reservation.getEndTime().format(FORMATTER));
        }
        dto.setStatus(reservation.getStatus());
        dto.setPurpose(reservation.getPurpose());
        dto.setApprovedBy(UserSummaryDto.fromEntity(reservation.getApprovedBy()));
        if (reservation.getApprovedAt() != null) {
            dto.setApprovedAt(reservation.getApprovedAt().format(FORMATTER));
        }
        if (reservation.getCreatedAt() != null) {
            dto.setCreatedAt(reservation.getCreatedAt().format(FORMATTER));
        }
        if (reservation.getUpdatedAt() != null) {
            dto.setUpdatedAt(reservation.getUpdatedAt().format(FORMATTER));
        }
        return dto;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public UserSummaryDto getUser() { return user; }
    public void setUser(UserSummaryDto user) { this.user = user; }
    
    public AssetDto getAsset() { return asset; }
    public void setAsset(AssetDto asset) { this.asset = asset; }
    
    public String getStartTime() { return startTime; }
    public void setStartTime(String startTime) { this.startTime = startTime; }
    
    public String getEndTime() { return endTime; }
    public void setEndTime(String endTime) { this.endTime = endTime; }
    
    public ReservationStatus getStatus() { return status; }
    public void setStatus(ReservationStatus status) { this.status = status; }
    
    public String getPurpose() { return purpose; }
    public void setPurpose(String purpose) { this.purpose = purpose; }
    
    public UserSummaryDto getApprovedBy() { return approvedBy; }
    public void setApprovedBy(UserSummaryDto approvedBy) { this.approvedBy = approvedBy; }
    
    public String getApprovedAt() { return approvedAt; }
    public void setApprovedAt(String approvedAt) { this.approvedAt = approvedAt; }
    
    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
    
    public String getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(String updatedAt) { this.updatedAt = updatedAt; }
}
