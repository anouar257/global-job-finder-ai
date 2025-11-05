import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { JobService, Job } from '../../../core/services/job.service';

@Component({
  selector: 'app-favorites',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './favorites.component.html',
  styleUrls: ['./favorites.component.css']
})
export class FavoritesComponent implements OnInit {
  favoriteJobs: Job[] = [];
  loading = false;
  isDarkMode = false;
  viewMode: 'grid' | 'list' = 'grid';
  selectedJob: Job | null = null;

  constructor(
    private jobService: JobService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadTheme();
    this.loadFavoriteJobs();
  }

  loadTheme(): void {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
      this.isDarkMode = savedTheme === 'dark';
    } else {
      this.isDarkMode = false;
    }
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

  toggleViewMode(): void {
    this.viewMode = this.viewMode === 'grid' ? 'list' : 'grid';
  }

  loadFavoriteJobs(): void {
    this.loading = true;
    const favoriteIds = this.getFavoriteIds();
    
    if (favoriteIds.length === 0) {
      this.loading = false;
      return;
    }

    // Charger tous les jobs et filtrer les favoris
    this.jobService.searchJobs({ page: 0, size: 100 }).subscribe({
      next: (response) => {
        this.favoriteJobs = response.content.filter(job => 
          favoriteIds.includes(job.id)
        );
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  getFavoriteIds(): number[] {
    const saved = localStorage.getItem('favorites');
    return saved ? JSON.parse(saved) : [];
  }

  removeFavorite(jobId: number): void {
    const favoriteIds = this.getFavoriteIds();
    const filtered = favoriteIds.filter(id => id !== jobId);
    localStorage.setItem('favorites', JSON.stringify(filtered));
    this.favoriteJobs = this.favoriteJobs.filter(job => job.id !== jobId);
  }

  goBack(): void {
    this.router.navigate(['/jobs']);
  }

  viewJobDetails(job: Job): void {
    console.log('View job:', job);
  }

  clearAllFavorites(): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer tous vos favoris ?')) {
      localStorage.setItem('favorites', JSON.stringify([]));
      this.favoriteJobs = [];
    }
  }

  openJobDetails(job: Job): void {
    this.selectedJob = job;
  }

  closeJobDetails(): void {
    this.selectedJob = null;
  }
}
