import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonContent,
  IonButton, IonInput, IonLabel,
  IonSegment, IonSegmentButton, IonIcon,
  IonSpinner, ToastController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  personOutline, businessOutline, eyeOutline,
  eyeOffOutline, personAddOutline
} from 'ionicons/icons';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    IonContent,
    IonButton, IonInput, IonLabel,
    IonSegment, IonSegmentButton, IonIcon,
    IonSpinner
  ]
})
export class LoginPage {
  selectedRole: 'user' | 'admin' = 'user';
  email = '';
  password = '';
  isLoading = false;
  showPassword = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private toastCtrl: ToastController
  ) {
    addIcons({ personOutline, businessOutline, eyeOutline, eyeOffOutline, personAddOutline });
  }

  async login() {
    if (!this.email || !this.password) {
      this.showToast('Please fill in all fields', 'warning');
      return;
    }
    this.isLoading = true;
    try {
      const result = await this.authService.login(this.email, this.password, this.selectedRole);
      if (result.success) {
        this.showToast('Welcome back!', 'success');
const route = this.selectedRole === 'admin' ? '/admin/post' : '/user/find';
        this.router.navigateByUrl(route, { replaceUrl: true });
      } else {
        this.showToast(result.message || 'Login failed', 'danger');
      }
    } catch (err: any) {
      this.showToast(err.message || 'An error occurred', 'danger');
    } finally {
      this.isLoading = false;
    }
  }

  goToRegister() {
    if (this.selectedRole === 'admin') {
      this.router.navigateByUrl('/register/employer');
    } else {
      this.router.navigateByUrl('/register/jobseeker');
    }
  }

  async showToast(message: string, color: string) {
    const toast = await this.toastCtrl.create({ message, duration: 3000, color, position: 'top' });
    await toast.present();
  }

  togglePassword() {
    this.showPassword = !this.showPassword;
  }
}