package com.globaljobfinder.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.globaljobfinder.dto.JobMatchEvent;
import com.globaljobfinder.kafka.JobEventProducer;
import com.globaljobfinder.model.Job;
import com.globaljobfinder.repository.JobRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

@Service
@RequiredArgsConstructor
@Slf4j
public class JobFetchService {

    private final JobRepository jobRepository;
    private final JobEventProducer jobEventProducer;
    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Value("${job.api.remotive.url}")
    private String remotiveUrl;

    @Value("${job.api.arbeitnow.url}")
    private String arbeitnowUrl;

    @Scheduled(cron = "${job.fetch.cron}")
    public void fetchJobsFromExternalAPIs() {
        log.info("Starting scheduled job fetch from external APIs");
        
        int remotiveCount = fetchFromRemotive();
        int arbeitnowCount = fetchFromArbeitnow();
        
        log.info("Job fetch completed. Remotive: {}, Arbeitnow: {}", remotiveCount, arbeitnowCount);
    }

    private int fetchFromRemotive() {
        try {
            log.info("Fetching jobs from Remotive API");
            String response = restTemplate.getForObject(remotiveUrl, String.class);
            
            JsonNode root = objectMapper.readTree(response);
            JsonNode jobs = root.get("jobs");
            
            int count = 0;
            if (jobs != null && jobs.isArray()) {
                for (JsonNode jobNode : jobs) {
                    String externalId = "remotive_" + jobNode.get("id").asText();
                    
                    if (!jobRepository.existsByExternalId(externalId)) {
                        String rawDescription = jobNode.has("description") ? jobNode.get("description").asText() : "";
                        String cleanDescription = cleanHtml(rawDescription);
                        
                        Job job = Job.builder()
                                .title(jobNode.get("title").asText())
                                .company(jobNode.get("company_name").asText())
                                .description(cleanDescription)
                                .jobType(jobNode.has("job_type") ? jobNode.get("job_type").asText() : "Full-time")
                                .location(jobNode.has("candidate_required_location") ? 
                                         jobNode.get("candidate_required_location").asText() : "Remote")
                                .salary(jobNode.has("salary") ? jobNode.get("salary").asText() : null)
                                .companyLogo(jobNode.has("company_logo") ? jobNode.get("company_logo").asText() : null)
                                .url(jobNode.get("url").asText())
                                .tags(jobNode.has("tags") ? jobNode.get("tags").toString() : "")
                                .externalId(externalId)
                                .sourceApi("Remotive")
                                .publishedAt(parseDate(jobNode.has("publication_date") ? 
                                            jobNode.get("publication_date").asText() : null))
                                .build();
                        
                        Job savedJob = jobRepository.save(job);
                        publishJobEvent(savedJob);
                        count++;
                    }
                }
            }
            
            log.info("Successfully fetched {} new jobs from Remotive", count);
            return count;
        } catch (Exception e) {
            log.error("Error fetching jobs from Remotive: {}", e.getMessage());
            return 0;
        }
    }

    private int fetchFromArbeitnow() {
        try {
            log.info("Fetching jobs from Arbeitnow API");
            String response = restTemplate.getForObject(arbeitnowUrl, String.class);
            
            JsonNode root = objectMapper.readTree(response);
            JsonNode jobs = root.get("data");
            
            int count = 0;
            if (jobs != null && jobs.isArray()) {
                for (JsonNode jobNode : jobs) {
                    String externalId = "arbeitnow_" + jobNode.get("slug").asText();
                    
                    if (!jobRepository.existsByExternalId(externalId)) {
                        String rawDescription = jobNode.has("description") ? jobNode.get("description").asText() : "";
                        String cleanDescription = cleanHtml(rawDescription);
                        
                        Job job = Job.builder()
                                .title(jobNode.get("title").asText())
                                .company(jobNode.has("company_name") ? jobNode.get("company_name").asText() : "Unknown")
                                .description(cleanDescription)
                                .jobType(jobNode.has("job_types") && jobNode.get("job_types").isArray() && 
                                        jobNode.get("job_types").size() > 0 ? 
                                        jobNode.get("job_types").get(0).asText() : "Full-time")
                                .location(jobNode.has("location") ? jobNode.get("location").asText() : "Remote")
                                .salary(null)
                                .companyLogo(null)
                                .url(jobNode.get("url").asText())
                                .tags(jobNode.has("tags") ? jobNode.get("tags").toString() : "")
                                .externalId(externalId)
                                .sourceApi("Arbeitnow")
                                .publishedAt(parseDate(jobNode.has("created_at") ? 
                                            jobNode.get("created_at").asText() : null))
                                .build();
                        
                        Job savedJob = jobRepository.save(job);
                        publishJobEvent(savedJob);
                        count++;
                    }
                }
            }
            
            log.info("Successfully fetched {} new jobs from Arbeitnow", count);
            return count;
        } catch (Exception e) {
            log.error("Error fetching jobs from Arbeitnow: {}", e.getMessage());
            return 0;
        }
    }
    
    /**
     * Clean HTML tags and format text for better readability
     */
    private String cleanHtml(String html) {
        if (html == null || html.isEmpty()) {
            return "";
        }
        
        // Remove HTML tags but preserve structure with newlines
        String cleaned = html
                // Replace closing tags with newlines for better formatting
                .replaceAll("</p>", "\n\n")
                .replaceAll("</div>", "\n")
                .replaceAll("</li>", "\n")
                .replaceAll("<br\\s*/?>", "\n")
                .replaceAll("<br>", "\n")
                // Remove all remaining HTML tags
                .replaceAll("<[^>]+>", "")
                // Decode common HTML entities
                .replace("&nbsp;", " ")
                .replace("&amp;", "&")
                .replace("&lt;", "<")
                .replace("&gt;", ">")
                .replace("&quot;", "\"")
                .replace("&#39;", "'")
                // Clean up excessive whitespace
                .replaceAll("[ \\t]+", " ")
                .replaceAll("\\n\\s+\\n", "\n\n")
                .replaceAll("\\n{3,}", "\n\n")
                .trim();
        
        return cleaned;
    }

    private LocalDateTime parseDate(String dateStr) {
        if (dateStr == null || dateStr.isEmpty()) {
            return LocalDateTime.now();
        }
        
        try {
            // Try Unix timestamp (for Arbeitnow)
            long timestamp = Long.parseLong(dateStr);
            return LocalDateTime.ofEpochSecond(timestamp, 0, java.time.ZoneOffset.UTC);
        } catch (NumberFormatException e) {
            try {
                // Try ISO format
                return LocalDateTime.parse(dateStr, DateTimeFormatter.ISO_DATE_TIME);
            } catch (Exception ex) {
                try {
                    // Try simple date format
                    return LocalDateTime.parse(dateStr + "T00:00:00");
                } catch (Exception exc) {
                    return LocalDateTime.now();
                }
            }
        }
    }

    /**
     * Publish job event to Kafka for real-time notifications
     */
    private void publishJobEvent(Job job) {
        try {
            JobMatchEvent event = new JobMatchEvent();
            event.setJobId(job.getId());
            event.setTitle(job.getTitle());
            event.setCompany(job.getCompany());
            event.setLocation(job.getLocation());
            event.setJobType(job.getJobType());
            event.setDescription(job.getDescription());
            event.setUrl(job.getUrl());
            event.setEventType("NEW_JOB");
            
            // Parse tags if available
            if (job.getTags() != null && !job.getTags().isEmpty()) {
                try {
                    JsonNode tagsNode = objectMapper.readTree(job.getTags());
                    if (tagsNode.isArray()) {
                        java.util.List<String> tagsList = new java.util.ArrayList<>();
                        tagsNode.forEach(tag -> tagsList.add(tag.asText()));
                        event.setTags(tagsList);
                    }
                } catch (Exception e) {
                    log.warn("Failed to parse tags for job {}", job.getId());
                }
            }
            
            jobEventProducer.sendJobEvent(event);
        } catch (Exception e) {
            log.error("Failed to publish job event for job {}", job.getId(), e);
            // Don't fail the job creation if Kafka publish fails
        }
    }
}
