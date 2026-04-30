import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonContent, IonButton, IonInput, IonTextarea,
  IonIcon, IonSpinner, ToastController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  logOutOutline, createOutline, checkmarkOutline,
  closeOutline, searchOutline, personOutline,
  trashOutline, addCircleOutline, pencilOutline
} from 'ionicons/icons';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-user-profile',
  templateUrl: './user-profile.page.html',
  styleUrls: ['./user-profile.page.scss'],
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    IonContent, IonButton, IonInput, IonTextarea,
    IonIcon, IonSpinner
  ]
})
export class UserProfilePage implements OnInit {
  isLoading = true;
  isSaving = false;
  isEditing = false;
  activePage = 'profile';
  newSkill = '';

  profile: any = null;
  education: any[] = [];
  experience: any[] = [];
  skills: any[] = [];

  // Edit form state
  editForm: any = {};
  editSkills: string[] = [];
  editEducation: any[] = [];
  editExperience: any[] = [];

  constructor(
    private authService: AuthService,
    private router: Router,
    private toastCtrl: ToastController
  ) {
    addIcons({
      logOutOutline, createOutline, checkmarkOutline,
      closeOutline, searchOutline, personOutline,
      trashOutline, addCircleOutline, pencilOutline
    });
  }

  ngOnInit() { this.loadProfile(); }

  async loadProfile() {
    this.isLoading = true;
    try {
      const user = await this.authService.getCurrentUser();
      if (!user) { this.router.navigateByUrl('/login', { replaceUrl: true }); return; }
      const data = await this.authService.getJobSeekerProfile(user.id);
      this.profile = { ...data.profile, email: user.email };
      this.education = data.education;
      this.experience = data.experience;
      this.skills = data.skills;
    } catch (err) {
      console.error(err);
    } finally {
      this.isLoading = false;
    }
  }

  toggleEdit() {
    // Populate edit form from current profile
    const nameParts = (this.profile.full_name || '').split(' ');
    this.editForm = {
      firstName: nameParts[0] || '',
      middleName: nameParts.length > 2 ? nameParts.slice(1, -1).join(' ') : '',
      lastName: nameParts.length > 1 ? nameParts[nameParts.length - 1] : '',
      dateOfBirth: this.profile.date_of_birth || '',
      placeOfBirth: this.profile.place_of_birth || '',
      gender: this.profile.gender || '',
      civilStatus: this.profile.civil_status || '',
      nationality: this.profile.nationality || '',
      religion: this.profile.religion || '',
      languages: this.profile.languages || '',
      phone: this.profile.phone || '',
      address: this.profile.address || '',
      bio: this.profile.bio || '',
      desiredPosition: this.profile.desired_position || '',
      employmentType: this.profile.employment_type || '',
      expectedSalary: this.profile.expected_salary || '',
      sssNumber: this.profile.sss_number || '',
      philhealthNumber: this.profile.philhealth_number || '',
      pagibigNumber: this.profile.pagibig_number || '',
      tinNumber: this.profile.tin_number || '',
      umidNumber: this.profile.umid_number || '',
      driversLicense: this.profile.drivers_license || '',
      passportNumber: this.profile.passport_number || '',
      votersId: this.profile.voters_id || '',
      emergencyName: this.profile.emergency_name || '',
      emergencyRelation: this.profile.emergency_relation || '',
      emergencyPhone: this.profile.emergency_phone || ''
    };
    this.editSkills = this.skills.map((s: any) => s.skill_name);
    this.editEducation = this.education.map(e => ({ ...e }));
    this.editExperience = this.experience.map(e => ({ ...e }));
    if (this.editEducation.length === 0) this.editEducation.push(this.newEdu());
    if (this.editExperience.length === 0) this.editExperience.push(this.newExp());
    this.isEditing = true;
  }

  cancelEdit() {
    this.isEditing = false;
    this.newSkill = '';
  }

  async saveProfile() {
    this.isSaving = true;
    try {
      const user = await this.authService.getCurrentUser();
      if (!user) return;

      const fullName = [
        this.editForm.firstName,
        this.editForm.middleName,
        this.editForm.lastName
      ].filter(Boolean).join(' ');

      const profileUpdate = {
        full_name: fullName,
        date_of_birth: this.editForm.dateOfBirth,
        place_of_birth: this.editForm.placeOfBirth,
        gender: this.editForm.gender,
        civil_status: this.editForm.civilStatus,
        nationality: this.editForm.nationality,
        religion: this.editForm.religion,
        languages: this.editForm.languages,
        phone: this.editForm.phone,
        address: this.editForm.address,
        bio: this.editForm.bio,
        desired_position: this.editForm.desiredPosition,
        employment_type: this.editForm.employmentType,
        expected_salary: this.editForm.expectedSalary ? Number(this.editForm.expectedSalary) : null,
        sss_number: this.editForm.sssNumber,
        philhealth_number: this.editForm.philhealthNumber,
        pagibig_number: this.editForm.pagibigNumber,
        tin_number: this.editForm.tinNumber,
        umid_number: this.editForm.umidNumber,
        drivers_license: this.editForm.driversLicense,
        passport_number: this.editForm.passportNumber,
        voters_id: this.editForm.votersId,
        emergency_name: this.editForm.emergencyName,
        emergency_relation: this.editForm.emergencyRelation,
        emergency_phone: this.editForm.emergencyPhone
      };

      await this.authService.updateProfile(user.id, profileUpdate);
      await this.authService.updateSkills(user.id, this.editSkills);
      await this.authService.updateEducation(user.id, this.editEducation.filter(e => e.school));
      await this.authService.updateExperience(user.id, this.editExperience.filter(e => e.position || e.company));

      await this.loadProfile();
      this.isEditing = false;
      this.showToast('Profile updated successfully!', 'success');
    } catch (err: any) {
      this.showToast(err.message || 'Failed to save', 'danger');
    } finally {
      this.isSaving = false;
    }
  }

  // Skills
  addSkill() {
    const s = this.newSkill.trim();
    if (s && !this.editSkills.includes(s)) this.editSkills.push(s);
    this.newSkill = '';
  }
  removeSkill(i: number) { this.editSkills.splice(i, 1); }

  // Education
  newEdu() { return { level: '', school: '', course: '', year_start: '', year_end: '', honors: '' }; }
  addEducation() { this.editEducation.push(this.newEdu()); }
  removeEducation(i: number) { this.editEducation.splice(i, 1); }

  // Experience
  newExp() { return { position: '', company: '', company_address: '', date_start: '', date_end: '', responsibilities: '' }; }
  addExperience() { this.editExperience.push(this.newExp()); }
  removeExperience(i: number) { this.editExperience.splice(i, 1); }

  goTo(page: string) {
    this.activePage = page === 'user/profile' ? 'profile' : 'find';
    this.router.navigateByUrl('/' + page);
  }

  async logout() {
    await this.authService.logout();
    this.router.navigateByUrl('/login', { replaceUrl: true });
  }

  getInitials(): string {
    if (!this.profile?.full_name) return '?';
    return this.profile.full_name.split(' ').map((n: string) => n[0]).slice(0, 2).join('').toUpperCase();
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' });
  }

  formatSalary(amount: number): string {
    return Number(amount).toLocaleString('en-PH');
  }

  formatLabel(value: string): string {
    if (!value) return '';
    return value.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  }

  hasGovIds(): boolean {
    if (!this.profile) return false;
    return !!(this.profile.sss_number || this.profile.philhealth_number ||
      this.profile.pagibig_number || this.profile.tin_number ||
      this.profile.umid_number || this.profile.drivers_license ||
      this.profile.passport_number || this.profile.voters_id);
  }

  async showToast(msg: string, color: string) {
    const t = await this.toastCtrl.create({ message: msg, duration: 3000, color, position: 'top' });
    await t.present();
  }
}