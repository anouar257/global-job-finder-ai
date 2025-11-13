package com.globaljobfinder.notification.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "candidate_preferences")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class CandidatePreferences {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private Long userId;  // Reference to user in auth_db

    @Column(nullable = false)
    private String email;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "preferred_job_types", joinColumns = @JoinColumn(name = "preference_id"))
    @Column(name = "job_type")
    private Set<String> preferredJobTypes = new HashSet<>();  // FULL_TIME, REMOTE, etc.

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "preferred_locations", joinColumns = @JoinColumn(name = "preference_id"))
    @Column(name = "location")
    private Set<String> preferredLocations = new HashSet<>();  // Paris, Remote, USA, etc.

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "preferred_skills", joinColumns = @JoinColumn(name = "preference_id"))
    @Column(name = "skill")
    private Set<String> preferredSkills = new HashSet<>();  // Java, Python, React, etc.

    @Column(length = 1000)
    private String keywords;  // Additional keywords for matching

    @Column(nullable = false)
    private Boolean notificationsEnabled = true;

    @Column(nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(nullable = false)
    private LocalDateTime updatedAt = LocalDateTime.now();

    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}
