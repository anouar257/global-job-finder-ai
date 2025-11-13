import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService, Notification } from '../../../core/services/notification.service';
import { ThemeService } from '../../../core/services/theme.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent implements OnInit, OnDestroy {
  isLoggedIn = false;
  userEmail = '';
  unreadCount = 0;
  recentNotifications: Notification[] = [];
  showNotificationDropdown = false;
  showMobileMenu = false;
  isConnected = false;
  isDarkMode = false;

  private destroy$ = new Subject<void>();
  private userId: number = 1; // Will be set from auth

  constructor(
    private authService: AuthService,
    private notificationService: NotificationService,
    private themeService: ThemeService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Subscribe to auth state
    this.authService.currentUser$
      .pipe(takeUntil(this.destroy$))
      .subscribe(user => {
        this.isLoggedIn = !!user;
        if (user) {
          this.userEmail = user.email;
          this.connectWebSocket();
        } else {
          this.disconnectWebSocket();
        }
      });

    // Subscribe to unread count
    this.notificationService.unreadCount$
      .pipe(takeUntil(this.destroy$))
      .subscribe(count => {
        this.unreadCount = count;
      });

    // Subscribe to recent notifications
    this.notificationService.notifications$
      .pipe(takeUntil(this.destroy$))
      .subscribe(notifications => {
        this.recentNotifications = notifications.slice(0, 5); // Keep only 5 most recent
      });

    // Subscribe to theme changes
    this.themeService.isDarkMode$
      .pipe(takeUntil(this.destroy$))
      .subscribe(isDark => {
        this.isDarkMode = isDark;
      });

    // Subscribe to connection status
    this.notificationService.connectionStatus$
      .pipe(takeUntil(this.destroy$))
      .subscribe(status => {
        this.isConnected = status;
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private connectWebSocket(): void {
    // Connect to WebSocket and load initial data
    if (!this.notificationService.isConnected()) {
      this.notificationService.connect(this.userId);
      this.notificationService.loadInitialNotifications(this.userId);
      this.notificationService.requestNotificationPermission();
    }
  }

  private disconnectWebSocket(): void {
    this.notificationService.disconnect();
  }

  toggleNotificationDropdown(): void {
    this.showNotificationDropdown = !this.showNotificationDropdown;
    if (this.showNotificationDropdown && this.recentNotifications.length === 0) {
      // Load recent notifications if not loaded
      this.notificationService.loadInitialNotifications(this.userId);
    }
  }

  closeNotificationDropdown(): void {
    this.showNotificationDropdown = false;
  }

  toggleMobileMenu(): void {
    this.showMobileMenu = !this.showMobileMenu;
  }

  markAsRead(notification: Notification): void {
    if (!notification.read) {
      this.notificationService.markAsRead(notification.id).subscribe({
        next: () => {
          notification.read = true;
        }
      });
    }
  }

  viewNotification(notification: Notification): void {
    this.markAsRead(notification);
    this.closeNotificationDropdown();
    this.router.navigate(['/jobs', notification.jobId]);
  }

  viewAllNotifications(): void {
    this.closeNotificationDropdown();
    this.router.navigate(['/notifications']);
  }

  markAllAsRead(): void {
    this.notificationService.markAllAsRead(this.userId).subscribe({
      next: () => {
        this.recentNotifications.forEach(n => n.read = true);
      }
    });
  }

  logout(): void {
    this.authService.logout();
    this.disconnectWebSocket();
    this.router.navigate(['/login']);
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  // Toggle theme globally
  toggleDarkMode(): void {
    this.themeService.toggleTheme();
  }

  // Close dropdowns when clicking outside
  onDocumentClick(event: Event): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.notification-dropdown-container')) {
      this.closeNotificationDropdown();
    }
  }
}
