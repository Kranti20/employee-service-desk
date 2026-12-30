
package com.pcodes.employeeservicedesk.service;

import com.pcodes.employeeservicedesk.entity.SupportRequest;
import com.pcodes.employeeservicedesk.repository.SupportRequestRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class SupportRequestService {

    private final SupportRequestRepository repository;

    // Constructor
    public SupportRequestService(SupportRequestRepository repository) {
        this.repository = repository;
    }

    // Create a new request
    public SupportRequest createRequest(SupportRequest request) {
        request.setStatus("OPEN");
        return repository.save(request);
    }

    // Get all requests
    public List<SupportRequest> getAllRequests() {
        return repository.findAll();
    }

    // Get one request using ID
    public SupportRequest getRequestById(Long id) {
        return repository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Request not found with ID: " + id));
    }

    // Update an existing request
    public SupportRequest updateRequest(Long id, SupportRequest updatedRequest) {

        SupportRequest existingRequest = getRequestById(id);

        existingRequest.setTitle(updatedRequest.getTitle());
        existingRequest.setDescription(updatedRequest.getDescription());
        existingRequest.setCategory(updatedRequest.getCategory());
        existingRequest.setPriority(updatedRequest.getPriority());
        existingRequest.setStatus(updatedRequest.getStatus());

        return repository.save(existingRequest);
    }

    // Change only the status
    public SupportRequest updateStatus(Long id, String status) {

        SupportRequest existingRequest = getRequestById(id);

        existingRequest.setStatus(status);

        return repository.save(existingRequest);
    }

    // Delete a request
    public void deleteRequest(Long id) {

        SupportRequest existingRequest = getRequestById(id);

        repository.delete(existingRequest);
    }
}
