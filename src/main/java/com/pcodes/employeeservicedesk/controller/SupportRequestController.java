
package com.pcodes.employeeservicedesk.controller;

import com.pcodes.employeeservicedesk.dto.ApiResponse;
import com.pcodes.employeeservicedesk.entity.SupportRequest;
import com.pcodes.employeeservicedesk.service.SupportRequestService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/requests")
@CrossOrigin(origins = {
        "http://localhost:5500",
        "http://127.0.0.1:5500",
        "http://localhost:63342",
        "http://127.0.0.1:63342"
})
public class SupportRequestController {

    private final SupportRequestService service;

    public SupportRequestController(SupportRequestService service) {
        this.service = service;
    }

    // Create request
    @PostMapping
    public ResponseEntity<ApiResponse> createRequest(
            @RequestBody SupportRequest request) {

        SupportRequest savedRequest = service.createRequest(request);

        return ResponseEntity.ok(
                new ApiResponse("Request created successfully!", savedRequest)
        );
    }

    // Get all requests
    @GetMapping
    public List<SupportRequest> getAllRequests() {
        return service.getAllRequests();
    }

    // Get request by ID
    @GetMapping("/{id}")
    public SupportRequest getRequestById(@PathVariable Long id) {
        return service.getRequestById(id);
    }

    // Update complete request
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse> updateRequest(
            @PathVariable Long id,
            @RequestBody SupportRequest request) {

        SupportRequest updatedRequest =
                service.updateRequest(id, request);

        return ResponseEntity.ok(
                new ApiResponse("Request updated successfully!", updatedRequest)
        );
    }

    // Update status
    @PatchMapping("/{id}/status")
    public ResponseEntity<ApiResponse> updateStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {

        SupportRequest updatedRequest =
                service.updateStatus(id, request.get("status"));

        return ResponseEntity.ok(
                new ApiResponse("Request status updated successfully!", updatedRequest)
        );
    }

    // Delete request
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse> deleteRequest(
            @PathVariable Long id) {

        service.deleteRequest(id);

        return ResponseEntity.ok(
                new ApiResponse("Request deleted successfully!", null)
        );
    }
}
