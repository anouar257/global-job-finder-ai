import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { NotificationService, Notification } from '../../core/services/notification.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './notifications.component.html',
  styleUrls: ['./notifications.component.css']
})
export class NotificationsComponent implements OnInit, OnDestroy {
  notifications: Notification[] = [];
  filteredNotifications: Notification[] = [];
  loading = true;
  currentFilter: 'all' | 'unread' | 'read' = 'all';
  
  currentPage = 0;
  totalPages = 0;
  totalElements = 0;
  pageSize = 20;
  
  userId: number = 1; // Will be set from auth
  
  private destroy$ = new Subject<void>();

  constructor(
    private notificationService: NotificationService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadNotifications();
    this.subscribeToRealTimeNotifications();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private subscribeToRealTimeNotifications(): void {
    // Subscribe to real-time notifications from WebSocket
    this.notificationService.notifications$
      .pipe(takeUntil(this.destroy$))
      .subscribe(notifications => {
        // Merge new notifications with existing ones
        const newIds = notifications.map(n => n.id);
        const filtered = this.notifications.filter(n => !newIds.includes(n.id));
        this.notifications = [...notifications, ...filtered];
        this.applyFilter();
      });
  }

  loadNotifications(): void {
    this.loading = true;
    this.notificationService.getUserNotifications(this.userId, this.currentPage, this.pageSize)
      .subscribe({
        next: (page) => {
          this.notifications = page.content;
          this.totalPages = page.totalPages;
          this.totalElements = page.totalElements;
          this.applyFilter();
          this.loading = false;
        },
        error: (error) => {
          console.error('Error loading notifications:', error);
          this.loading = false;
        }
      });
  }

  applyFilter(): void {
    switch (this.currentFilter) {
      case 'unread':
        this.filteredNotifications = this.notifications.filter(n => !n.read);
        break;
      case 'read':
        this.filteredNotifications = this.notifications.filter(n => n.read);
        break;
      default:
        this.filteredNotifications = [...this.notifications];
    }
  }

  setFilter(filter: 'all' | 'unread' | 'read'): void {
    this.currentFilter = filter;
    if (filter === 'unread') {
      this.loadUnreadNotifications();
    } else {
      this.applyFilter();
    }
  }

  private loadUnreadNotifications(): void {
    this.loading = true;
    this.notificationService.getUnreadNotifications(this.userId)
      .subscribe({
        next: (notifications) => {
          this.filteredNotifications = notifications;
          this.loading = false;
        },
        error: (error) => {
          console.error('Error loading unread notifications:', error);
          this.loading = false;
        }
      });
  }

  markAsRead(notification: Notification): void {
    if (!notification.read) {
      this.notificationService.markAsRead(notification.id).subscribe({
        next: () => {
          notification.read = true;
          this.applyFilter();
        },
        error: (error) => console.error('Error marking as read:', error)
      });
    }
  }

  markAllAsRead(): void {
    this.notificationService.markAllAsRead(this.userId).subscribe({
      next: () => {
        this.notifications.forEach(n => n.read = true);
        this.applyFilter();
      },
      error: (error) => console.error('Error marking all as read:', error)
    });
  }

  deleteNotification(notification: Notification): void {
    if (confirm('Delete this notification?')) {
      this.notificationService.deleteNotification(notification.id).subscribe({
        next: () => {
          this.notifications = this.notifications.filter(n => n.id !== notification.id);
          this.applyFilter();
        },
        error: (error) => console.error('Error deleting notification:', error)
      });
    }
  }

  viewJob(notification: Notification): void {
    this.markAsRead(notification);
    // Navigate to job details
    this.router.navigate(['/jobs', notification.jobId]);
  }

  getMatchScoreClass(score: number): string {
    if (score >= 70) return 'text-green-600 dark:text-green-400';
    if (score >= 50) return 'text-blue-600 dark:text-blue-400';
    if (score >= 30) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-gray-600 dark:text-gray-400';
  }

  getMatchScoreLabel(score: number): string {
    if (score >= 70) return 'Excellent Match';
    if (score >= 50) return 'Good Match';
    if (score >= 30) return 'Fair Match';
    return 'Low Match';
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages - 1) {
      this.currentPage++;
      this.loadNotifications();
    }
  }

  previousPage(): void {
    if (this.currentPage > 0) {
      this.currentPage--;
      this.loadNotifications();
    }
  }

  get unreadCount(): number {
    return this.notifications.filter(n => !n.read).length;
  }
}
