import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { 
  CandidatePreferencesService, 
  CandidatePreferences,
  JOB_TYPES,
  POPULAR_LOCATIONS,
  POPULAR_SKILLS
} from '../../core/services/candidate-preferences.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-preferences',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './preferences.component.html',
  styleUrls: ['./preferences.component.css']
})
export class PreferencesComponent implements OnInit {
  preferencesForm!: FormGroup;
  loading = false;
  saving = false;
  hasExistingPreferences = false;
  successMessage = '';
  errorMessage = '';

  // Data for dropdowns
  jobTypes = JOB_TYPES;
  popularLocations = POPULAR_LOCATIONS;
  popularSkills = POPULAR_SKILLS;

  // Selected items
  selectedJobTypes: string[] = [];
  selectedLocations: string[] = [];
  selectedSkills: string[] = [];

  // Custom inputs
  customLocation = '';
  customSkill = '';

  userId: number = 1; // Will be set from auth

  constructor(
    private fb: FormBuilder,
    private preferencesService: CandidatePreferencesService,
    private authService: AuthService
  ) {
    this.initializeForm();
  }

  ngOnInit(): void {
    this.loadUserInfo();
    this.loadExistingPreferences();
  }

  private initializeForm(): void {
    this.preferencesForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      keywords: [''],
      notificationsEnabled: [true]
    });
  }

  private loadUserInfo(): void {
    this.authService.currentUser$.subscribe(user => {
      if (user) {
        this.preferencesForm.patchValue({
          email: user.email
        });
        // In production, extract userId from JWT or user object
        // For now, using hardcoded value
      }
    });
  }

  private loadExistingPreferences(): void {
    this.loading = true;
    this.preferencesService.getPreferences(this.userId).subscribe({
      next: (preferences) => {
        this.hasExistingPreferences = true;
        this.selectedJobTypes = preferences.preferredJobTypes || [];
        this.selectedLocations = preferences.preferredLocations || [];
        this.selectedSkills = preferences.preferredSkills || [];
        
        this.preferencesForm.patchValue({
          email: preferences.email,
          keywords: preferences.keywords,
          notificationsEnabled: preferences.notificationsEnabled
        });
        
        this.loading = false;
      },
      error: () => {
        this.hasExistingPreferences = false;
        this.loading = false;
      }
    });
  }

  toggleJobType(jobType: string): void {
    const index = this.selectedJobTypes.indexOf(jobType);
    if (index > -1) {
      this.selectedJobTypes.splice(index, 1);
    } else {
      this.selectedJobTypes.push(jobType);
    }
  }

  toggleLocation(location: string): void {
    const index = this.selectedLocations.indexOf(location);
    if (index > -1) {
      this.selectedLocations.splice(index, 1);
    } else {
      this.selectedLocations.push(location);
    }
  }

  addCustomLocation(): void {
    if (this.customLocation.trim() && !this.selectedLocations.includes(this.customLocation.trim())) {
      this.selectedLocations.push(this.customLocation.trim());
      this.customLocation = '';
    }
  }

  removeLocation(location: string): void {
    const index = this.selectedLocations.indexOf(location);
    if (index > -1) {
      this.selectedLocations.splice(index, 1);
    }
  }

  toggleSkill(skill: string): void {
    const index = this.selectedSkills.indexOf(skill);
    if (index > -1) {
      this.selectedSkills.splice(index, 1);
    } else {
      this.selectedSkills.push(skill);
    }
  }

  addCustomSkill(): void {
    if (this.customSkill.trim() && !this.selectedSkills.includes(this.customSkill.trim())) {
      this.selectedSkills.push(this.customSkill.trim());
      this.customSkill = '';
    }
  }

  removeSkill(skill: string): void {
    const index = this.selectedSkills.indexOf(skill);
    if (index > -1) {
      this.selectedSkills.splice(index, 1);
    }
  }

  onSubmit(): void {
    if (this.preferencesForm.valid) {
      this.saving = true;
      this.errorMessage = '';
      this.successMessage = '';

      const preferences: CandidatePreferences = {
        userId: this.userId,
        email: this.preferencesForm.value.email,
        preferredJobTypes: this.selectedJobTypes,
        preferredLocations: this.selectedLocations,
        preferredSkills: this.selectedSkills,
        keywords: this.preferencesForm.value.keywords,
        notificationsEnabled: this.preferencesForm.value.notificationsEnabled
      };

      this.preferencesService.createOrUpdatePreferences(preferences).subscribe({
        next: () => {
          this.saving = false;
          this.successMessage = '✅ Preferences saved successfully! You will receive notifications for matching jobs.';
          this.hasExistingPreferences = true;
          setTimeout(() => this.successMessage = '', 5000);
        },
        error: (error) => {
          this.saving = false;
          this.errorMessage = '❌ Failed to save preferences. Please try again.';
          console.error('Error saving preferences:', error);
          setTimeout(() => this.errorMessage = '', 5000);
        }
      });
    }
  }

  deletePreferences(): void {
    if (confirm('Are you sure you want to delete your preferences? You will stop receiving job notifications.')) {
      this.preferencesService.deletePreferences(this.userId).subscribe({
        next: () => {
          this.hasExistingPreferences = false;
          this.selectedJobTypes = [];
          this.selectedLocations = [];
          this.selectedSkills = [];
          this.preferencesForm.reset({
            notificationsEnabled: true
          });
          this.successMessage = '✅ Preferences deleted successfully.';
          setTimeout(() => this.successMessage = '', 5000);
        },
        error: (error) => {
          this.errorMessage = '❌ Failed to delete preferences.';
          console.error('Error deleting preferences:', error);
          setTimeout(() => this.errorMessage = '', 5000);
        }
      });
    }
  }
}
