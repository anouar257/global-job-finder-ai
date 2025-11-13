package com.globaljobfinder.notification.repository;

import com.globaljobfinder.notification.model.CandidatePreferences;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CandidatePreferencesRepository extends JpaRepository<CandidatePreferences, Long> {
    
    Optional<CandidatePreferences> findByUserId(Long userId);
    
    List<CandidatePreferences> findByNotificationsEnabled(Boolean enabled);
    
    boolean existsByUserId(Long userId);
}
