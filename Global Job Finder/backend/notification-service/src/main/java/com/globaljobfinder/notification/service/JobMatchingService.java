package com.globaljobfinder.notification.service;

import com.globaljobfinder.notification.dto.JobMatchEvent;
import com.globaljobfinder.notification.model.CandidatePreferences;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

/**
 * Service to match new jobs with candidate preferences
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class JobMatchingService {

    private final CandidatePreferencesService preferencesService;
    private final NotificationService notificationService;

    /**
     * Process a new job and match it with candidate preferences
     */
    public void processNewJob(JobMatchEvent jobEvent) {
        log.info("Processing new job for matching: {} - {}", jobEvent.getJobId(), jobEvent.getTitle());
        
        List<CandidatePreferences> allPreferences = preferencesService.getAllEnabledPreferences();
        log.info("Found {} candidates with notifications enabled", allPreferences.size());
        
        for (CandidatePreferences preferences : allPreferences) {
            if (isJobMatching(jobEvent, preferences)) {
                log.info("Job {} matches preferences for userId: {}", jobEvent.getJobId(), preferences.getUserId());
                createMatchNotification(jobEvent, preferences);
            }
        }
    }

    /**
     * Check if a job matches candidate preferences
     */
    private boolean isJobMatching(JobMatchEvent job, CandidatePreferences preferences) {
        int matchScore = 0;
        
        // Check job type match
        if (preferences.getPreferredJobTypes() != null && !preferences.getPreferredJobTypes().isEmpty()) {
            if (job.getJobType() != null && preferences.getPreferredJobTypes().contains(job.getJobType())) {
                matchScore += 30;
                log.debug("Job type match for userId {}: {}", preferences.getUserId(), job.getJobType());
            }
        }
        
        // Check location match
        if (preferences.getPreferredLocations() != null && !preferences.getPreferredLocations().isEmpty()) {
            if (job.getLocation() != null) {
                for (String prefLocation : preferences.getPreferredLocations()) {
                    if (job.getLocation().toLowerCase().contains(prefLocation.toLowerCase())) {
                        matchScore += 25;
                        log.debug("Location match for userId {}: {}", preferences.getUserId(), prefLocation);
                        break;
                    }
                }
            }
        }
        
        // Check skills match
        if (preferences.getPreferredSkills() != null && !preferences.getPreferredSkills().isEmpty()) {
            Set<String> jobSkills = extractSkills(job);
            for (String skill : preferences.getPreferredSkills()) {
                if (jobSkills.stream().anyMatch(js -> js.toLowerCase().contains(skill.toLowerCase()))) {
                    matchScore += 15;
                    log.debug("Skill match for userId {}: {}", preferences.getUserId(), skill);
                }
            }
        }
        
        // Check keywords match
        if (preferences.getKeywords() != null && !preferences.getKeywords().isEmpty()) {
            String jobText = (job.getTitle() + " " + job.getDescription()).toLowerCase();
            String[] keywords = preferences.getKeywords().toLowerCase().split(",");
            for (String keyword : keywords) {
                if (jobText.contains(keyword.trim())) {
                    matchScore += 10;
                    log.debug("Keyword match for userId {}: {}", preferences.getUserId(), keyword.trim());
                }
            }
        }
        
        // Match if score is >= 30 (at least one strong match)
        boolean isMatch = matchScore >= 30;
        log.debug("Match score for userId {} and job {}: {} - Match: {}", 
                  preferences.getUserId(), job.getJobId(), matchScore, isMatch);
        
        return isMatch;
    }

    /**
     * Extract skills from job tags and description
     */
    private Set<String> extractSkills(JobMatchEvent job) {
        Set<String> skills = new HashSet<>();
        
        if (job.getTags() != null) {
            skills.addAll(job.getTags());
        }
        
        // Could add more sophisticated skill extraction from description
        if (job.getDescription() != null) {
            // Add common tech skills found in description
            String desc = job.getDescription().toLowerCase();
            String[] commonSkills = {"java", "python", "javascript", "react", "angular", "vue", 
                                     "spring", "docker", "kubernetes", "aws", "azure", "node"};
            for (String skill : commonSkills) {
                if (desc.contains(skill)) {
                    skills.add(skill);
                }
            }
        }
        
        return skills;
    }

    /**
     * Create notification for matched job
     */
    private void createMatchNotification(JobMatchEvent job, CandidatePreferences preferences) {
        String message = String.format(
            "Une nouvelle offre correspond à vos critères :\n• %s\n• Entreprise: %s\n• Localisation: %s\n• Type: %s",
            job.getTitle(),
            job.getCompany() != null ? job.getCompany() : "Non spécifiée",
            job.getLocation() != null ? job.getLocation() : "Non spécifiée",
            job.getJobType() != null ? job.getJobType() : "Non spécifié"
        );
        
        notificationService.createNotification(
            preferences.getUserId(),
            job.getJobId(),
            job.getTitle(),
            job.getCompany(),
            job.getLocation(),
            message
        );
    }
}
