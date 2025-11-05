package com.globaljobfinder.controller;

import com.globaljobfinder.repository.JobRepository;
import com.globaljobfinder.service.JobFetchService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class JobFetchController {

    private final JobFetchService jobFetchService;
    private final JobRepository jobRepository;

    @PostMapping("/fetch-jobs")
    public ResponseEntity<Map<String, Object>> fetchJobsManually() {
        jobFetchService.fetchJobsFromExternalAPIs();
        
        Map<String, Object> response = new HashMap<>();
        response.put("status", "success");
        response.put("message", "Job fetch triggered successfully. Check logs for details.");
        response.put("totalJobsInDatabase", jobRepository.count());
        
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/job-count")
    public ResponseEntity<Map<String, Object>> getJobCount() {
        Map<String, Object> response = new HashMap<>();
        response.put("totalJobs", jobRepository.count());
        response.put("status", "success");
        
        return ResponseEntity.ok(response);
    }
}
