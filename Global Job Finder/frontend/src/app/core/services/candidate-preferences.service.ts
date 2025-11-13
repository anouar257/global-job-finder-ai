import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface CandidatePreferences {
  id?: number;
  userId: number;
  email: string;
  preferredJobTypes: string[];
  preferredLocations: string[];
  preferredSkills: string[];
  keywords: string;
  notificationsEnabled: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export const JOB_TYPES = [
  { value: 'FULL_TIME', label: 'Full-time (CDI)' },
  { value: 'PART_TIME', label: 'Part-time' },
  { value: 'CONTRACT', label: 'Contract (CDD)' },
  { value: 'TEMPORARY', label: 'Temporary' },
  { value: 'INTERNSHIP', label: 'Internship' },
  { value: 'REMOTE', label: 'Remote' },
  { value: 'HYBRID', label: 'Hybrid' },
  { value: 'FREELANCE', label: 'Freelance' }
];

export const POPULAR_LOCATIONS = [
  'Paris', 'Lyon', 'Marseille', 'Toulouse', 'Nice', 'Bordeaux',
  'Remote', 'France', 'Europe', 'USA', 'Canada', 'UK', 'Germany',
  'Netherlands', 'Switzerland', 'Belgium', 'Spain', 'Italy'
];

export const POPULAR_SKILLS = [
  'Java', 'Spring Boot', 'Python', 'Django', 'JavaScript', 'TypeScript',
  'Angular', 'React', 'Vue.js', 'Node.js', 'Docker', 'Kubernetes',
  'AWS', 'Azure', 'GCP', 'SQL', 'MongoDB', 'PostgreSQL', 'Redis',
  'Kafka', 'RabbitMQ', 'Microservices', 'REST API', 'GraphQL',
  'CI/CD', 'Git', 'Agile', 'Scrum', 'DevOps', 'Machine Learning',
  'AI', 'NLP', 'Data Science', 'TensorFlow', 'PyTorch'
];

@Injectable({
  providedIn: 'root'
})
export class CandidatePreferencesService {
  private apiUrl = 'http://localhost:9100/api/preferences';

  constructor(private http: HttpClient) {}

  /**
   * Create or update candidate preferences
   */
  createOrUpdatePreferences(preferences: CandidatePreferences): Observable<CandidatePreferences> {
    return this.http.post<CandidatePreferences>(this.apiUrl, preferences);
  }

  /**
   * Get preferences for a specific user
   */
  getPreferences(userId: number): Observable<CandidatePreferences> {
    return this.http.get<CandidatePreferences>(`${this.apiUrl}/${userId}`);
  }

  /**
   * Enable or disable notifications
   */
  toggleNotifications(userId: number, enabled: boolean): Observable<CandidatePreferences> {
    return this.http.put<CandidatePreferences>(
      `${this.apiUrl}/${userId}/notifications?enabled=${enabled}`,
      {}
    );
  }

  /**
   * Delete user preferences
   */
  deletePreferences(userId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${userId}`);
  }

  /**
   * Check if user has preferences configured
   */
  hasPreferences(userId: number): Observable<boolean> {
    return new Observable(observer => {
      this.getPreferences(userId).subscribe({
        next: () => {
          observer.next(true);
          observer.complete();
        },
        error: () => {
          observer.next(false);
          observer.complete();
        }
      });
    });
  }
}
