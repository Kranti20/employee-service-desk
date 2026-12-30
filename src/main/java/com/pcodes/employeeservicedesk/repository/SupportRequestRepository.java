package com.pcodes.employeeservicedesk.repository;

import com.pcodes.employeeservicedesk.entity.SupportRequest;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SupportRequestRepository
        extends JpaRepository<SupportRequest, Long> {

}
