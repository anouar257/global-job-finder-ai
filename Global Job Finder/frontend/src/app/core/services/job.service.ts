import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Job {
  id: number;
  title: string;
  company: string;
  description: string;
  jobType: string;
  location: string;
  salary?: string;
  companyLogo?: string;
  url: string;
  tags?: string;
  sourceApi: string;
  publishedAt: string;
  createdAt: string;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

export interface JobSearchParams {
  keyword?: string;
  location?: string;
  jobType?: string;
  page?: number;
  size?: number;
  sortBy?: string;
  sortDir?: string;
}

@Injectable({
  providedIn: 'root'
})
export class JobService {
  private apiUrl = `${environment.apiUrl}/api/jobs`;

  constructor(private http: HttpClient) {}

  searchJobs(params: JobSearchParams): Observable<PageResponse<Job>> {
    let httpParams = new HttpParams();
    
    if (params.keyword) httpParams = httpParams.set('keyword', params.keyword);
    if (params.location) httpParams = httpParams.set('location', params.location);
    if (params.jobType) httpParams = httpParams.set('jobType', params.jobType);
    if (params.page !== undefined) httpParams = httpParams.set('page', params.page.toString());
    if (params.size !== undefined) httpParams = httpParams.set('size', params.size.toString());
    if (params.sortBy) httpParams = httpParams.set('sortBy', params.sortBy);
    if (params.sortDir) httpParams = httpParams.set('sortDir', params.sortDir);

    return this.http.get<PageResponse<Job>>(`${this.apiUrl}/search`, { params: httpParams });
  }

  getJobById(id: number): Observable<Job> {
    return this.http.get<Job>(`${this.apiUrl}/${id}`);
  }

  summarizeJob(id: number): Observable<{ summary: string }> {
    return this.http.get<{ summary: string }>(`${this.apiUrl}/${id}/summarize`);
  }
}
