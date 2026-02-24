package com.fleetops.controller;

import com.fleetops.service.ReportsService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/reports")
@CrossOrigin(origins = "http://localhost:5173")
public class ReportsController {

    private final ReportsService reportsService;

    public ReportsController(ReportsService reportsService) {
        this.reportsService = reportsService;
    }

    @GetMapping("/stats")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<Map<String, Object>> getStats(@RequestParam(defaultValue = "daily") String period) {
        Map<String, Object> stats = reportsService.getStats(period);
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/utilization")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<Map<String, Object>> getUtilization(@RequestParam(defaultValue = "daily") String period) {
        Map<String, Object> utilization = reportsService.getUtilization(period);
        return ResponseEntity.ok(utilization);
    }
}
