package com.globaljobfinder.notification.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * Event sent via Kafka when a new job is created
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class JobMatchEvent {

    private Long jobId;
    private String title;
    private String company;
    private String location;
    private String jobType;
    private String description;
    private List<String> tags;
    private String url;
    
    // For debugging
    private String eventType = "NEW_JOB";
}
