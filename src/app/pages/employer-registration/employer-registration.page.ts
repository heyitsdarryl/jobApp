import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonContent, IonButton, IonInput, IonTextarea,
  IonIcon, IonSpinner, ToastController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  arrowBackOutline, arrowForwardOutline,
  checkmarkOutline, eyeOutline, eyeOffOutline
} from 'ionicons/icons';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-employer-registration',
  templateUrl: './employer-registration.html',
  styleUrls: ['./employer-registration.page.scss'],
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    IonContent, IonButton, IonInput, IonTextarea,
    IonIcon, IonSpinner
  ]
})
export class EmployerRegistrationPage {
  currentStep = 1;
  totalSteps = 3;
  isLoading = false;
  showPw = false;

  stepLabels = [
    'Personal Information',
    'Business Information',
    'Registration & Contacts'
  ];

  get stepArray() { return Array(this.totalSteps).fill(0); }
  get progressWidth() { return `${((this.currentStep - 1) / (this.totalSteps - 1)) * 100}%`; }

  form = {
    // Step 1 - Personal
    firstName: '', middleName: '', lastName: '',
    gender: '', dateOfBirth: '',
    civilStatus: '', citizenship: 'Filipino',
    position: '', phone: '', email: '',
    password: '', homeAddress: '',

    // Step 2 - Business Info
    businessName: '', businessType: '',
    natureOfBusiness: '', industryCategory: '',
    businessAddress: '', municipality: '',
    province: '', zipCode: '',

    // Step 3 - Registration & Contacts
    dtiNumber: '', secNumber: '',
    mayorsPermit: '', birTin: '',
    companyEmail: '', companyPhone: '',
    facebookPage: '', agreedToTerms: false
  };

  constructor(
    private authService: AuthService,
    private router: Router,
    private toastCtrl: ToastController
  ) {
    addIcons({ arrowBackOutline, arrowForwardOutline, checkmarkOutline, eyeOutline, eyeOffOutline });
  }

  nextStep() {
    if (!this.validateStep()) return;
    if (this.currentStep < this.totalSteps) this.currentStep++;
    window.scrollTo(0, 0);
  }

  prevStep() {
    if (this.currentStep > 1) this.currentStep--;
    window.scrollTo(0, 0);
  }

  validateStep(): boolean {
    if (this.currentStep === 1) {
      if (!this.form.firstName || !this.form.lastName) {
        this.showToast('First and Last name are required', 'warning'); return false;
      }
      if (!this.form.gender) {
        this.showToast('Please select your gender', 'warning'); return false;
      }
      if (!this.form.dateOfBirth) {
        this.showToast('Date of birth is required', 'warning'); return false;
      }
      if (!this.form.citizenship) {
        this.showToast('Citizenship is required', 'warning'); return false;
      }
      if (!this.form.position) {
        this.showToast('Please select your position in the company', 'warning'); return false;
      }
      if (!this.form.phone) {
        this.showToast('Mobile number is required', 'warning'); return false;
      }
      if (!this.form.email) {
        this.showToast('Email address is required', 'warning'); return false;
      }
      if (!this.form.password || this.form.password.length < 8) {
        this.showToast('Password must be at least 8 characters', 'warning'); return false;
      }
      if (!this.form.homeAddress) {
        this.showToast('Home address is required', 'warning'); return false;
      }
    }

    if (this.currentStep === 2) {
      if (!this.form.businessName) {
        this.showToast('Business name is required', 'warning'); return false;
      }
      if (!this.form.businessType) {
        this.showToast('Please select business type', 'warning'); return false;
      }
      if (!this.form.natureOfBusiness) {
        this.showToast('Nature of business is required', 'warning'); return false;
      }
      if (!this.form.industryCategory) {
        this.showToast('Please select an industry category', 'warning'); return false;
      }
      if (!this.form.businessAddress || !this.form.municipality || !this.form.province) {
        this.showToast('Please complete the business address', 'warning'); return false;
      }
    }

    if (this.currentStep === 3) {
      if (!this.form.companyEmail || !this.form.companyPhone) {
        this.showToast('Company email and phone are required', 'warning'); return false;
      }
      if (!this.form.agreedToTerms) {
        this.showToast('Please confirm the accuracy of your information', 'warning'); return false;
      }
    }

    return true;
  }

  async register() {
    if (!this.validateStep()) return;
    this.isLoading = true;
    try {
      const result = await this.authService.register({
        email: this.form.email,
        password: this.form.password,
        role: 'admin',
        firstName: this.form.firstName,
        middleName: this.form.middleName,
        lastName: this.form.lastName,
        gender: this.form.gender,
        dateOfBirth: this.form.dateOfBirth,
        civilStatus: this.form.civilStatus,
        citizenship: this.form.citizenship,
        position: this.form.position,
        phone: this.form.phone,
        homeAddress: this.form.homeAddress,
        businessName: this.form.businessName,
        businessType: this.form.businessType,
        natureOfBusiness: this.form.natureOfBusiness,
        industryCategory: this.form.industryCategory,
        businessAddress: this.form.businessAddress,
        municipality: this.form.municipality,
        province: this.form.province,
        zipCode: this.form.zipCode,
        dtiNumber: this.form.dtiNumber,
        secNumber: this.form.secNumber,
        mayorsPermit: this.form.mayorsPermit,
        birTin: this.form.birTin,
        companyEmail: this.form.companyEmail,
        companyPhone: this.form.companyPhone,
        facebookPage: this.form.facebookPage
      });

      if (result.success) {
        this.showToast('Employer account created! Please sign in.', 'success');
        this.router.navigateByUrl('/login', { replaceUrl: true });
      } else {
        this.showToast(result.message || 'Registration failed', 'danger');
      }
    } catch (err: any) {
      this.showToast(err.message || 'An error occurred', 'danger');
    } finally {
      this.isLoading = false;
    }
  }

  goBack() { this.router.navigateByUrl('/login'); }

  async showToast(msg: string, color: string) {
    const t = await this.toastCtrl.create({ message: msg, duration: 3000, color, position: 'top' });
    await t.present();
  }
}