package com.globaljobfinder.service;

import com.globaljobfinder.dto.JobDTO;
import com.globaljobfinder.model.Job;
import com.globaljobfinder.repository.JobRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class JobService {

    private final JobRepository jobRepository;

    public Page<JobDTO> searchJobs(String keyword, String location, String jobType, Pageable pageable) {
        log.info("Searching jobs with keyword: {}, location: {}, jobType: {}", keyword, location, jobType);
        
        Page<Job> jobs = jobRepository.searchJobs(keyword, location, jobType, pageable);
        return jobs.map(this::convertToDTO);
    }

    public JobDTO getJobById(Long id) {
        log.info("Getting job by id: {}", id);
        
        Job job = jobRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Job not found with id: " + id));
        
        return convertToDTO(job);
    }

    @Transactional
    public JobDTO createJob(JobDTO jobDTO) {
        log.info("Creating new job: {}", jobDTO.getTitle());
        
        Job job = convertToEntity(jobDTO);
        Job savedJob = jobRepository.save(job);
        
        return convertToDTO(savedJob);
    }

    @Transactional
    public void deleteJob(Long id) {
        log.info("Deleting job with id: {}", id);
        
        if (!jobRepository.existsById(id)) {
            throw new RuntimeException("Job not found with id: " + id);
        }
        
        jobRepository.deleteById(id);
    }

    private JobDTO convertToDTO(Job job) {
        return JobDTO.builder()
                .id(job.getId())
                .title(job.getTitle())
                .company(job.getCompany())
                .description(job.getDescription())
                .jobType(job.getJobType())
                .location(job.getLocation())
                .salary(job.getSalary())
                .companyLogo(job.getCompanyLogo())
                .url(job.getUrl())
                .tags(job.getTags())
                .sourceApi(job.getSourceApi())
                .publishedAt(job.getPublishedAt())
                .createdAt(job.getCreatedAt())
                .build();
    }

    private Job convertToEntity(JobDTO dto) {
        return Job.builder()
                .title(dto.getTitle())
                .company(dto.getCompany())
                .description(dto.getDescription())
                .jobType(dto.getJobType())
                .location(dto.getLocation())
                .salary(dto.getSalary())
                .companyLogo(dto.getCompanyLogo())
                .url(dto.getUrl())
                .tags(dto.getTags())
                .sourceApi(dto.getSourceApi())
                .publishedAt(dto.getPublishedAt())
                .build();
    }
}
