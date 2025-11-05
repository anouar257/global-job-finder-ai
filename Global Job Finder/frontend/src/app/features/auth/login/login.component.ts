import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {
  loginForm: FormGroup;
  errorMessage = '';
  loading = false;
  showPassword = false;
  rememberMe = false;
  isDarkMode = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]]
    });
  }

  ngOnInit(): void {
    // Charger le thème sauvegardé (par défaut: mode clair)
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
      this.isDarkMode = savedTheme === 'dark';
    } else {
      this.isDarkMode = false; // Mode clair par défaut
      localStorage.setItem('theme', 'light');
    }
    this.applyTheme();

    // Charger remember me
    const savedEmail = localStorage.getItem('rememberedEmail');
    if (savedEmail) {
      this.loginForm.patchValue({ email: savedEmail });
      this.rememberMe = true;
    }
  }

  onSubmit(): void {
    if (this.loginForm.valid) {
      this.loading = true;
      this.errorMessage = '';

      // Sauvegarder l'email si remember me
      if (this.rememberMe) {
        localStorage.setItem('rememberedEmail', this.loginForm.value.email);
      } else {
        localStorage.removeItem('rememberedEmail');
      }
      
      this.authService.login(this.loginForm.value).subscribe({
        next: () => {
          this.router.navigate(['/jobs']);
        },
        error: (error) => {
          this.errorMessage = error.error?.message || 'Échec de la connexion. Vérifiez vos identifiants.';
          this.loading = false;
        }
      });
    }
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  toggleDarkMode(): void {
    this.isDarkMode = !this.isDarkMode;
    this.applyTheme();
    localStorage.setItem('theme', this.isDarkMode ? 'dark' : 'light');
  }

  private applyTheme(): void {
    if (this.isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }

  onForgotPassword(): void {
    // TODO: Implémenter la fonctionnalité mot de passe oublié
    alert('Fonctionnalité "Mot de passe oublié" à venir!');
  }

  socialLogin(provider: 'google' | 'github' | 'linkedin'): void {
    // TODO: Implémenter OAuth social login
    alert(`Connexion avec ${provider} à venir!`);
  }
}
