import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { Client, IMessage } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

export interface Notification {
  id: number;
  userId: number;
  jobId: number;
  jobTitle: string;
  company: string;
  location: string;
  jobType: string;
  matchScore: number;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface NotificationPage {
  content: Notification[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private apiUrl = 'http://localhost:9100/api/notifications';
  private wsUrl = 'http://localhost:9100/ws';
  
  private stompClient: Client | null = null;
  private notificationsSubject = new BehaviorSubject<Notification[]>([]);
  private unreadCountSubject = new BehaviorSubject<number>(0);
  private connectionStatusSubject = new BehaviorSubject<boolean>(false);
  
  public notifications$ = this.notificationsSubject.asObservable();
  public unreadCount$ = this.unreadCountSubject.asObservable();
  public connectionStatus$ = this.connectionStatusSubject.asObservable();

  constructor(private http: HttpClient) {}

  /**
   * Connect to WebSocket with auto-reconnect
   */
  connect(userId: number): void {
    if (this.stompClient && this.stompClient.connected) {
      console.log('WebSocket already connected');
      return;
    }

    console.log('Connecting to WebSocket...');
    
    this.stompClient = new Client({
      webSocketFactory: () => new SockJS(this.wsUrl),
      
      connectHeaders: {},
      
      debug: (str) => {
        console.log('STOMP Debug:', str);
      },
      
      reconnectDelay: 5000, // Auto-reconnect every 5 seconds
      
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
      
      onConnect: () => {
        console.log('✅ WebSocket Connected');
        this.connectionStatusSubject.next(true);
        
        // Subscribe to user-specific notifications topic
        this.stompClient?.subscribe(`/topic/notifications/${userId}`, (message: IMessage) => {
          const notification: Notification = JSON.parse(message.body);
          console.log('📬 New notification received:', notification);
          
          // Add to notifications array
          const current = this.notificationsSubject.value;
          this.notificationsSubject.next([notification, ...current]);
          
          // Update unread count
          this.unreadCountSubject.next(this.unreadCountSubject.value + 1);
          
          // Show browser notification if supported
          this.showBrowserNotification(notification);
        });
      },
      
      onStompError: (frame) => {
        console.error('❌ STOMP Error:', frame);
        this.connectionStatusSubject.next(false);
      },
      
      onWebSocketError: (event) => {
        console.error('❌ WebSocket Error:', event);
        this.connectionStatusSubject.next(false);
      },
      
      onDisconnect: () => {
        console.log('⚠️ WebSocket Disconnected');
        this.connectionStatusSubject.next(false);
      }
    });

    this.stompClient.activate();
  }

  /**
   * Disconnect from WebSocket
   */
  disconnect(): void {
    if (this.stompClient) {
      this.stompClient.deactivate();
      this.stompClient = null;
      this.connectionStatusSubject.next(false);
      console.log('✅ WebSocket Disconnected');
    }
  }

  /**
   * Get all notifications for a user (paginated)
   */
  getUserNotifications(userId: number, page: number = 0, size: number = 20): Observable<NotificationPage> {
    return this.http.get<NotificationPage>(`${this.apiUrl}/user/${userId}?page=${page}&size=${size}`);
  }

  /**
   * Get unread notifications count
   */
  getUnreadCount(userId: number): Observable<number> {
    return this.http.get<number>(`${this.apiUrl}/user/${userId}/unread-count`);
  }

  /**
   * Get only unread notifications
   */
  getUnreadNotifications(userId: number): Observable<Notification[]> {
    return this.http.get<Notification[]>(`${this.apiUrl}/user/${userId}/unread`);
  }

  /**
   * Mark notification as read
   */
  markAsRead(notificationId: number): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${notificationId}/read`, {});
  }

  /**
   * Mark all notifications as read for a user
   */
  markAllAsRead(userId: number): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/user/${userId}/read-all`, {});
  }

  /**
   * Delete a notification
   */
  deleteNotification(notificationId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${notificationId}`);
  }

  /**
   * Load initial notifications and update count
   */
  loadInitialNotifications(userId: number): void {
    // Load recent notifications
    this.getUserNotifications(userId, 0, 10).subscribe({
      next: (page) => {
        this.notificationsSubject.next(page.content);
      },
      error: (error) => console.error('Error loading notifications:', error)
    });

    // Load unread count
    this.getUnreadCount(userId).subscribe({
      next: (count) => {
        this.unreadCountSubject.next(count);
      },
      error: (error) => console.error('Error loading unread count:', error)
    });
  }

  /**
   * Show browser notification
   */
  private showBrowserNotification(notification: Notification): void {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('New Job Match! 🎯', {
        body: `${notification.jobTitle} at ${notification.company}\nMatch Score: ${notification.matchScore}`,
        icon: '/assets/logo.png',
        badge: '/assets/badge.png',
        tag: `notification-${notification.id}`,
        requireInteraction: false
      });
    }
  }

  /**
   * Request browser notification permission
   */
  requestNotificationPermission(): void {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          console.log('✅ Browser notifications enabled');
        }
      });
    }
  }

  /**
   * Check if WebSocket is connected
   */
  isConnected(): boolean {
    return this.stompClient?.connected || false;
  }
}
