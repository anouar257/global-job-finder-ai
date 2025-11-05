import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface CVAnalysisResponse {
  skills: string[];
  companies: string[];
  experience_summary: string;
  raw_text: string;
}

@Injectable({
  providedIn: 'root'
})
export class CVService {
  private apiUrl = 'http://localhost:8080/api/cv';

  constructor(private http: HttpClient) {}

  /**
   * Upload and parse CV file
   * @param file The CV file to upload
   * @returns Observable with parsed CV data
   */
  uploadAndParseCv(file: File): Observable<CVAnalysisResponse> {
    const formData = new FormData();
    formData.append('file', file);

    return this.http.post<CVAnalysisResponse>(`${this.apiUrl}/parse`, formData);
  }

  /**
   * Health check for CV service
   */
  healthCheck(): Observable<any> {
    return this.http.get(`${this.apiUrl}/health`);
  }
}
