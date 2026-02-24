package com.fleetops.service;

import com.fleetops.model.AuditLog;
import com.fleetops.repository.AuditLogRepository;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@Transactional
public class AuditService {

    private final AuditLogRepository auditLogRepository;

    public AuditService(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    public void log(Long userId, String username, String action, String entityType, Long entityId, String details) {
        AuditLog log = new AuditLog(userId, username, action, entityType, entityId, details);
        auditLogRepository.save(log);
    }

    public void log(Long userId, String username, String action, String entityType, Long entityId) {
        log(userId, username, action, entityType, entityId, null);
    }

    @Transactional(readOnly = true)
    public List<AuditLog> getLogsByUser(Long userId) {
        return auditLogRepository.findByUserId(userId);
    }

    @Transactional(readOnly = true)
    public List<AuditLog> getLogsByEntity(String entityType, Long entityId) {
        return auditLogRepository.findByEntityType(entityType).stream()
            .filter(log -> log.getEntityId().equals(entityId))
            .toList();
    }

    @Transactional(readOnly = true)
    public List<AuditLog> getLogsByDateRange(LocalDateTime start, LocalDateTime end) {
        return auditLogRepository.findByCreatedAtBetween(start, end);
    }

    @Transactional(readOnly = true)
    public List<AuditLog> getAllLogs() {
        return auditLogRepository.findAll();
    }
}
