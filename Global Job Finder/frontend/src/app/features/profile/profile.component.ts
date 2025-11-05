import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CVService, CVAnalysisResponse } from '../../core/services/cv.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit {
  isDarkMode = false;
  uploading = false;
  uploadSuccess = false;
  uploadError = '';
  saveSuccess = false;
  saveError = '';

  // User profile data
  userProfile = {
    name: '',
    email: '',
    phone: '',
    location: '',
    title: '',
    skills: '',
    experience: '',
    education: '',
    companies: ''
  };

  // CV analysis data
  cvAnalysis: CVAnalysisResponse | null = null;

  constructor(
    private cvService: CVService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadTheme();
    this.loadUserProfile();
  }

  loadTheme(): void {
    const savedTheme = localStorage.getItem('theme');
    this.isDarkMode = savedTheme === 'dark';
    this.applyTheme();
  }

  applyTheme(): void {
    if (this.isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }

  toggleDarkMode(): void {
    this.isDarkMode = !this.isDarkMode;
    this.applyTheme();
    localStorage.setItem('theme', this.isDarkMode ? 'dark' : 'light');
  }

  loadUserProfile(): void {
    // Load user profile from localStorage or API
    const savedProfile = localStorage.getItem('userProfile');
    if (savedProfile) {
      this.userProfile = JSON.parse(savedProfile);
    }
  }

  saveUserProfile(): void {
    // Validation basique
    if (!this.userProfile.name || !this.userProfile.email) {
      this.saveError = 'Veuillez remplir au moins le nom et l\'email';
      setTimeout(() => this.saveError = '', 3000);
      return;
    }

    try {
      // Sauvegarder dans localStorage
      localStorage.setItem('userProfile', JSON.stringify(this.userProfile));
      
      // Afficher message de succès
      this.saveSuccess = true;
      this.saveError = '';
      
      // Masquer le message après 3 secondes
      setTimeout(() => {
        this.saveSuccess = false;
      }, 3000);
      
      console.log('Profil sauvegardé:', this.userProfile);
    } catch (error) {
      this.saveError = 'Erreur lors de la sauvegarde du profil';
      setTimeout(() => this.saveError = '', 3000);
    }
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      this.uploadCv(file);
    }
  }

  uploadCv(file: File): void {
    // Validate file type
    if (!file.name.endsWith('.pdf') && !file.name.endsWith('.docx') && !file.name.endsWith('.doc')) {
      this.uploadError = 'Seuls les fichiers PDF et DOCX sont acceptés';
      return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      this.uploadError = 'La taille du fichier ne doit pas dépasser 10MB';
      return;
    }

    this.uploading = true;
    this.uploadError = '';
    this.uploadSuccess = false;

    this.cvService.uploadAndParseCv(file).subscribe({
      next: (response: CVAnalysisResponse) => {
        this.cvAnalysis = response;
        this.uploading = false;
        this.uploadSuccess = true;

        // Auto-fill profile with extracted data
        this.autofillProfile(response);

        // Hide success message after 3 seconds
        setTimeout(() => {
          this.uploadSuccess = false;
        }, 3000);
      },
      error: (error) => {
        console.error('Error uploading CV:', error);
        this.uploading = false;
        this.uploadError = error.error?.error || 'Erreur lors du traitement du CV. Veuillez réessayer.';

        // Hide error message after 5 seconds
        setTimeout(() => {
          this.uploadError = '';
        }, 5000);
      }
    });
  }

  autofillProfile(analysis: CVAnalysisResponse): void {
    // Auto-fill skills
    if (analysis.skills && analysis.skills.length > 0) {
      this.userProfile.skills = analysis.skills.join(', ');
    }

    // Auto-fill companies
    if (analysis.companies && analysis.companies.length > 0) {
      this.userProfile.companies = analysis.companies.join(', ');
    }

    // Auto-fill experience summary
    if (analysis.experience_summary) {
      this.userProfile.experience = analysis.experience_summary;
    }
  }

  showSuccessMessage(message: string): void {
    console.log(message);
    this.uploadSuccess = true;
    setTimeout(() => {
      this.uploadSuccess = false;
    }, 3000);
  }

  goBack(): void {
    this.router.navigate(['/jobs']);
  }

  triggerFileInput(fileInput: HTMLInputElement): void {
    fileInput.click();
  }
}
