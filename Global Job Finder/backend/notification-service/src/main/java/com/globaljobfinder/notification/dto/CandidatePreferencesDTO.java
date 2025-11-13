package com.globaljobfinder.notification.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotNull;
import java.util.Set;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CandidatePreferencesDTO {

    private Long id;

    @NotNull(message = "User ID is required")
    private Long userId;

    @NotNull(message = "Email is required")
    @Email(message = "Email must be valid")
    private String email;

    private Set<String> preferredJobTypes;
    
    private Set<String> preferredLocations;
    
    private Set<String> preferredSkills;
    
    private String keywords;
    
    private Boolean notificationsEnabled = true;
}
