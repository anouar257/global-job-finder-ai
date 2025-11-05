import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { JobService, Job, JobSearchParams } from '../../../core/services/job.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-job-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './job-list.component.html',
  styleUrls: ['./job-list.component.css']
})
export class JobListComponent implements OnInit {
  jobs: Job[] = [];
  selectedJob: Job | null = null;
  jobSummary = '';
  loading = false;
  loadingSummary = false;
  
  // Search params
  keyword = '';
  location = '';
  jobType = '';
  
  // Advanced filters
  showFilters = false;
  minSalary = 0;
  dateFilter: 'all' | '24h' | '7days' | '30days' = 'all';
  remote = false;
  
  // Pagination
  currentPage = 0;
  totalPages = 0;
  pageSize = 12;
  
  // UI States
  isDarkMode = false;
  viewMode: 'grid' | 'list' = 'grid';
  favorites: Set<number> = new Set();
  
  // Skeleton
  skeletonArray = Array(6).fill(0);

  constructor(
    private jobService: JobService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadTheme();
    this.loadFavorites();
    this.searchJobs();
  }

  loadTheme(): void {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
      this.isDarkMode = savedTheme === 'dark';
    } else {
      this.isDarkMode = false; // Mode clair par défaut
      localStorage.setItem('theme', 'light');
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

  loadFavorites(): void {
    const saved = localStorage.getItem('favorites');
    if (saved) {
      this.favorites = new Set(JSON.parse(saved));
    }
  }

  saveFavorites(): void {
    localStorage.setItem('favorites', JSON.stringify(Array.from(this.favorites)));
  }

  searchJobs(): void {
    this.loading = true;
    const params: JobSearchParams = {
      keyword: this.keyword || undefined,
      location: this.location || undefined,
      jobType: this.jobType || undefined,
      page: this.currentPage,
      size: this.pageSize,
      sortBy: 'createdAt',
      sortDir: 'DESC'
    };

    this.jobService.searchJobs(params).subscribe({
      next: (response) => {
        console.log('Jobs loaded:', response);
        this.jobs = response.content || [];
        this.totalPages = response.totalPages || 0;
        this.loading = false;
        
        // If no jobs found, try loading with empty params
        if (this.jobs.length === 0 && this.currentPage === 0) {
          console.log('No jobs found, retrying with empty params...');
          this.retryLoadJobs();
        }
      },
      error: (error) => {
        console.error('Error loading jobs:', error);
        this.loading = false;
        
        // Retry with empty params on error
        if (this.currentPage === 0) {
          console.log('Retrying with empty params...');
          this.retryLoadJobs();
        }
      }
    });
  }

  retryLoadJobs(): void {
    const params: JobSearchParams = {
      page: 0,
      size: this.pageSize,
      sortBy: 'createdAt',
      sortDir: 'DESC'
    };

    this.jobService.searchJobs(params).subscribe({
      next: (response) => {
        console.log('Retry successful:', response);
        this.jobs = response.content || [];
        this.totalPages = response.totalPages || 0;
      },
      error: (error) => {
        console.error('Retry failed:', error);
        this.jobs = [];
      }
    });
  }

  openJobDetails(job: Job): void {
    this.selectedJob = job;
    this.jobSummary = '';
    this.loadAiSummary(job.id);
  }

  closeJobDetails(): void {
    this.selectedJob = null;
    this.jobSummary = '';
  }

  loadAiSummary(jobId: number): void {
    this.loadingSummary = true;
    this.jobService.summarizeJob(jobId).subscribe({
      next: (response) => {
        this.jobSummary = response.summary;
        this.loadingSummary = false;
      },
      error: (error) => {
        console.error('Error loading summary:', error);
        this.jobSummary = 'Summary unavailable';
        this.loadingSummary = false;
      }
    });
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages - 1) {
      this.currentPage++;
      this.searchJobs();
    }
  }

  prevPage(): void {
    if (this.currentPage > 0) {
      this.currentPage--;
      this.searchJobs();
    }
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  goToFavorites(): void {
    this.router.navigate(['/favorites']);
  }

  goToProfile(): void {
    this.router.navigate(['/profile']);
  }

  onSearch(): void {
    this.currentPage = 0;
    this.searchJobs();
  }

  clearFilters(): void {
    this.keyword = '';
    this.location = '';
    this.jobType = '';
    this.minSalary = 0;
    this.dateFilter = 'all';
    this.remote = false;
    this.currentPage = 0;
    this.searchJobs();
  }

  toggleFilters(): void {
    this.showFilters = !this.showFilters;
  }

  toggleViewMode(): void {
    this.viewMode = this.viewMode === 'grid' ? 'list' : 'grid';
  }

  // Favoris
  toggleFavorite(jobId: number, event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    if (this.favorites.has(jobId)) {
      this.favorites.delete(jobId);
    } else {
      this.favorites.add(jobId);
    }
    this.saveFavorites();
  }

  isFavorite(jobId: number): boolean {
    return this.favorites.has(jobId);
  }

  // Helpers
  isNew(job: Job): boolean {
    const oneDayAgo = new Date();
    oneDayAgo.setDate(oneDayAgo.getDate() - 1);
    return new Date(job.publishedAt) > oneDayAgo;
  }

  isHot(job: Job): boolean {
    // Job is "hot" if it has high engagement (simplified: has salary + remote)
    return !!job.salary && job.location?.toLowerCase().includes('remote');
  }

  getJobTags(job: Job): string[] {
    if (!job.tags) return [];
    return job.tags.split(',').map(t => t.trim()).filter(t => t.length > 0);
  }

  getTruncatedDescription(description: string, maxLength: number = 150): string {
    if (description.length <= maxLength) return description;
    return description.substring(0, maxLength) + '...';
  }
}
