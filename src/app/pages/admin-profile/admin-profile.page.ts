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
  closeOutline, businessOutline, addCircleOutline,
  pencilOutline
} from 'ionicons/icons';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-admin-profile',
  templateUrl: './admin-profile.page.html',
  styleUrls: ['./admin-profile.page.scss'],
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    IonContent, IonButton, IonInput, IonTextarea,
    IonIcon, IonSpinner
  ]
})
export class AdminProfilePage implements OnInit {
  isLoading = true;
  isSaving = false;
  isEditing = false;
  activePage = 'profile';

  profile: any = null;
  editForm: any = {};

  constructor(
    private authService: AuthService,
    private router: Router,
    private toastCtrl: ToastController
  ) {
    addIcons({
      logOutOutline, createOutline, checkmarkOutline,
      closeOutline, businessOutline, addCircleOutline, pencilOutline
    });
  }

  ngOnInit() { this.loadProfile(); }

  async loadProfile() {
    this.isLoading = true;
    try {
      const user = await this.authService.getCurrentUser();
      if (!user) { this.router.navigateByUrl('/login', { replaceUrl: true }); return; }
      const { data } = await this.authService.getUserProfile(user.id);
      this.profile = { ...data, email: user.email };
    } catch (err) {
      console.error('Failed to load admin profile', err);
    } finally {
      this.isLoading = false;
    }
  }

  toggleEdit() {
    const nameParts = (this.profile.full_name || '').split(' ');
    this.editForm = {
      firstName: nameParts[0] || '',
      middleName: nameParts.length > 2 ? nameParts.slice(1, -1).join(' ') : '',
      lastName: nameParts.length > 1 ? nameParts[nameParts.length - 1] : '',
      gender: this.profile.gender || '',
      dateOfBirth: this.profile.date_of_birth || '',
      civilStatus: this.profile.civil_status || '',
      citizenship: this.profile.nationality || '',
      position: this.profile.position_in_company || '',
      phone: this.profile.phone || '',
      homeAddress: this.profile.address || '',
      businessName: this.profile.business_name || '',
      businessType: this.profile.business_type || '',
      natureOfBusiness: this.profile.nature_of_business || '',
      industry: this.profile.industry || '',
      businessAddress: this.profile.business_address || '',
      municipality: this.profile.municipality || '',
      province: this.profile.province || '',
      zipCode: this.profile.zip_code || '',
      companyEmail: this.profile.company_email || '',
      companyPhone: this.profile.company_phone || '',
      facebookPage: this.profile.facebook_page || '',
      dtiNumber: this.profile.dti_number || '',
      secNumber: this.profile.sec_number || '',
      mayorsPermit: this.profile.mayors_permit || '',
      birTin: this.profile.bir_tin || ''
    };
    this.isEditing = true;
  }

  cancelEdit() { this.isEditing = false; }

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
        gender: this.editForm.gender,
        date_of_birth: this.editForm.dateOfBirth,
        civil_status: this.editForm.civilStatus,
        nationality: this.editForm.citizenship,
        position_in_company: this.editForm.position,
        phone: this.editForm.phone,
        address: this.editForm.homeAddress,
        business_name: this.editForm.businessName,
        business_type: this.editForm.businessType,
        nature_of_business: this.editForm.natureOfBusiness,
        industry: this.editForm.industry,
        business_address: this.editForm.businessAddress,
        municipality: this.editForm.municipality,
        province: this.editForm.province,
        zip_code: this.editForm.zipCode,
        company_email: this.editForm.companyEmail,
        company_phone: this.editForm.companyPhone,
        facebook_page: this.editForm.facebookPage,
        dti_number: this.editForm.dtiNumber,
        sec_number: this.editForm.secNumber,
        mayors_permit: this.editForm.mayorsPermit,
        bir_tin: this.editForm.birTin
      };

      await this.authService.updateProfile(user.id, profileUpdate);
      await this.loadProfile();
      this.isEditing = false;
      this.showToast('Profile updated successfully!', 'success');
    } catch (err: any) {
      this.showToast(err.message || 'Failed to save', 'danger');
    } finally {
      this.isSaving = false;
    }
  }

  goTo(page: string) {
    this.activePage = page === 'admin/profile' ? 'profile' : 'post';
    this.router.navigateByUrl('/' + page);
  }

  async logout() {
    await this.authService.logout();
    this.router.navigateByUrl('/login', { replaceUrl: true });
  }

  getInitials(): string {
    const name = this.profile?.business_name || this.profile?.full_name || '';
    return name.split(' ').map((w: string) => w[0]).slice(0, 2).join('').toUpperCase() || 'EM';
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-PH', {
      year: 'numeric', month: 'long', day: 'numeric'
    });
  }

  formatLabel(value: string): string {
    if (!value) return '';
    return value.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  }

  hasRegistrationDocs(): boolean {
    if (!this.profile) return false;
    return !!(this.profile.dti_number || this.profile.sec_number ||
      this.profile.mayors_permit || this.profile.bir_tin);
  }

  async showToast(msg: string, color: string) {
    const t = await this.toastCtrl.create({ message: msg, duration: 3000, color, position: 'top' });
    await t.present();
  }
}