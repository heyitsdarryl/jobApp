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
  arrowBackOutline, arrowForwardOutline, addOutline,
  closeOutline, trashOutline, checkmarkOutline,
  addCircleOutline, eyeOutline, eyeOffOutline
} from 'ionicons/icons';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-user-registration',
  templateUrl: './user-registration.html',
  styleUrls: ['./user-registration.page.scss'],
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    IonContent, IonButton, IonInput, IonTextarea,
    IonIcon, IonSpinner
  ]
})
export class UserRegistrationPage {
  currentStep = 1;
  totalSteps = 5;
  isLoading = false;
  showPw = false;
  newSkill = '';

  stepLabels = [
    'Personal Information',
    'Educational Background',
    'Work Experience',
    'Skills & Preferences',
    'Government IDs'
  ];

  get stepArray() { return Array(this.totalSteps).fill(0); }
  get progressWidth() { return `${((this.currentStep - 1) / (this.totalSteps - 1)) * 100}%`; }

  form = {
    // Step 1 - Personal
    firstName: '', middleName: '', lastName: '',
    address: '', dateOfBirth: '', placeOfBirth: '',
    gender: '', civilStatus: '', nationality: 'Filipino',
    religion: '', phone: '', email: '', password: '',

    // Step 2 - Education
    education: [this.newEdu()],

    // Step 3 - Experience
    experiences: [this.newExp()],

    // Step 4 - Skills & Preferences
    skills: [] as string[],
    desiredPosition: '', employmentType: '',
    expectedSalary: '', bio: '', languages: '',

    // Step 5 - Government IDs
    sssNumber: '', philhealthNumber: '', pagibigNumber: '',
    tinNumber: '', umidNumber: '', votersId: '',
    driversLicense: '', passportNumber: '',
    emergencyName: '', emergencyRelation: '', emergencyPhone: ''
  };

  constructor(
    private authService: AuthService,
    private router: Router,
    private toastCtrl: ToastController
  ) {
    addIcons({
      arrowBackOutline, arrowForwardOutline, addOutline,
      closeOutline, trashOutline, checkmarkOutline,
      addCircleOutline, eyeOutline, eyeOffOutline
    });
  }

  newEdu() {
    return { level: '', school: '', course: '', yearStart: '', yearEnd: '', honors: '' };
  }
  newExp() {
    return { position: '', company: '', companyAddress: '', dateStart: '', dateEnd: '', responsibilities: '' };
  }

  addEducation() { this.form.education.push(this.newEdu()); }
  removeEducation(i: number) { this.form.education.splice(i, 1); }

  addExperience() { this.form.experiences.push(this.newExp()); }
  removeExperience(i: number) { this.form.experiences.splice(i, 1); }

  addSkill() {
    const s = this.newSkill.trim();
    if (s && !this.form.skills.includes(s)) { this.form.skills.push(s); }
    this.newSkill = '';
  }
  removeSkill(i: number) { this.form.skills.splice(i, 1); }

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
      if (!this.form.email) {
        this.showToast('Email address is required', 'warning'); return false;
      }
      if (!this.form.password || this.form.password.length < 8) {
        this.showToast('Password must be at least 8 characters', 'warning'); return false;
      }
      if (!this.form.phone) {
        this.showToast('Contact number is required', 'warning'); return false;
      }
      if (!this.form.dateOfBirth) {
        this.showToast('Date of birth is required', 'warning'); return false;
      }
    }
    if (this.currentStep === 2) {
      const hasValid = this.form.education.some(e => e.level && e.school);
      if (!hasValid) {
        this.showToast('Please fill in at least one education entry', 'warning'); return false;
      }
    }
    if (this.currentStep === 4) {
      if (this.form.skills.length === 0) {
        this.showToast('Please add at least one skill', 'warning'); return false;
      }
      if (!this.form.desiredPosition) {
        this.showToast('Desired job position is required', 'warning'); return false;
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
        role: 'user',
        firstName: this.form.firstName,
        middleName: this.form.middleName,
        lastName: this.form.lastName,
        address: this.form.address,
        dateOfBirth: this.form.dateOfBirth,
        placeOfBirth: this.form.placeOfBirth,
        gender: this.form.gender,
        civilStatus: this.form.civilStatus,
        nationality: this.form.nationality,
        religion: this.form.religion,
        phone: this.form.phone,
        education: this.form.education,
        experiences: this.form.experiences,
        skills: this.form.skills,
        desiredPosition: this.form.desiredPosition,
        employmentType: this.form.employmentType,
        expectedSalary: this.form.expectedSalary,
        bio: this.form.bio,
        languages: this.form.languages,
        sssNumber: this.form.sssNumber,
        philhealthNumber: this.form.philhealthNumber,
        pagibigNumber: this.form.pagibigNumber,
        tinNumber: this.form.tinNumber,
        umidNumber: this.form.umidNumber,
        votersId: this.form.votersId,
        driversLicense: this.form.driversLicense,
        passportNumber: this.form.passportNumber,
        emergencyName: this.form.emergencyName,
        emergencyRelation: this.form.emergencyRelation,
        emergencyPhone: this.form.emergencyPhone
      });

      if (result.success) {
        this.showToast('Account created! Please sign in.', 'success');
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