package com.globaljobfinder.notification.service;

import com.globaljobfinder.notification.dto.CandidatePreferencesDTO;
import com.globaljobfinder.notification.model.CandidatePreferences;
import com.globaljobfinder.notification.repository.CandidatePreferencesRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class CandidatePreferencesService {

    private final CandidatePreferencesRepository preferencesRepository;

    @Transactional
    public CandidatePreferencesDTO createOrUpdatePreferences(CandidatePreferencesDTO dto) {
        log.info("Creating/Updating preferences for userId: {}", dto.getUserId());
        
        CandidatePreferences preferences = preferencesRepository
                .findByUserId(dto.getUserId())
                .orElse(new CandidatePreferences());
        
        preferences.setUserId(dto.getUserId());
        preferences.setEmail(dto.getEmail());
        preferences.setPreferredJobTypes(dto.getPreferredJobTypes());
        preferences.setPreferredLocations(dto.getPreferredLocations());
        preferences.setPreferredSkills(dto.getPreferredSkills());
        preferences.setKeywords(dto.getKeywords());
        preferences.setNotificationsEnabled(dto.getNotificationsEnabled());
        
        CandidatePreferences saved = preferencesRepository.save(preferences);
        return mapToDTO(saved);
    }

    public Optional<CandidatePreferencesDTO> getPreferences(Long userId) {
        return preferencesRepository.findByUserId(userId)
                .map(this::mapToDTO);
    }

    public List<CandidatePreferences> getAllEnabledPreferences() {
        return preferencesRepository.findByNotificationsEnabled(true);
    }

    @Transactional
    public void toggleNotifications(Long userId, Boolean enabled) {
        preferencesRepository.findByUserId(userId).ifPresent(pref -> {
            pref.setNotificationsEnabled(enabled);
            preferencesRepository.save(pref);
            log.info("Toggled notifications for userId: {} to {}", userId, enabled);
        });
    }

    @Transactional
    public void deletePreferences(Long userId) {
        preferencesRepository.findByUserId(userId).ifPresent(pref -> {
            preferencesRepository.delete(pref);
            log.info("Deleted preferences for userId: {}", userId);
        });
    }

    private CandidatePreferencesDTO mapToDTO(CandidatePreferences preferences) {
        CandidatePreferencesDTO dto = new CandidatePreferencesDTO();
        dto.setId(preferences.getId());
        dto.setUserId(preferences.getUserId());
        dto.setEmail(preferences.getEmail());
        dto.setPreferredJobTypes(preferences.getPreferredJobTypes());
        dto.setPreferredLocations(preferences.getPreferredLocations());
        dto.setPreferredSkills(preferences.getPreferredSkills());
        dto.setKeywords(preferences.getKeywords());
        dto.setNotificationsEnabled(preferences.getNotificationsEnabled());
        return dto;
    }
}
