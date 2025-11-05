package com.globaljobfinder.controller;

import com.globaljobfinder.dto.JobDTO;
import com.globaljobfinder.service.AiSummarizerService;
import com.globaljobfinder.service.JobService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/jobs")
@RequiredArgsConstructor
@Tag(name = "Jobs", description = "Job management APIs")
public class JobController {

    private final JobService jobService;
    private final AiSummarizerService aiSummarizerService;

    @GetMapping("/search")
    @Operation(summary = "Search jobs with filters and pagination")
    public ResponseEntity<Page<JobDTO>> searchJobs(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) String jobType,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "DESC") String sortDir
    ) {
        Sort sort = sortDir.equalsIgnoreCase("ASC") ? 
                   Sort.by(sortBy).ascending() : 
                   Sort.by(sortBy).descending();
        
        Pageable pageable = PageRequest.of(page, size, sort);
        Page<JobDTO> jobs = jobService.searchJobs(keyword, location, jobType, pageable);
        
        return ResponseEntity.ok(jobs);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get job by ID")
    public ResponseEntity<JobDTO> getJobById(@PathVariable Long id) {
        return ResponseEntity.ok(jobService.getJobById(id));
    }

    @GetMapping("/{id}/summarize")
    @Operation(summary = "Get AI-generated summary of job description")
    public ResponseEntity<Map<String, String>> summarizeJob(@PathVariable Long id) {
        JobDTO job = jobService.getJobById(id);
        String summary = aiSummarizerService.summarizeJobDescription(job.getDescription());
        
        Map<String, String> response = new HashMap<>();
        response.put("summary", summary);
        
        return ResponseEntity.ok(response);
    }

    @PostMapping
    @Operation(summary = "Create a new job (Admin only)")
    public ResponseEntity<JobDTO> createJob(@RequestBody JobDTO jobDTO) {
        return ResponseEntity.ok(jobService.createJob(jobDTO));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a job (Admin only)")
    public ResponseEntity<Void> deleteJob(@PathVariable Long id) {
        jobService.deleteJob(id);
        return ResponseEntity.noContent().build();
    }
}
