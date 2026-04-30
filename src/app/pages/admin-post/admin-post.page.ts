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
  addOutline, addCircleOutline, closeOutline, trashOutline,
  createOutline, sendOutline, businessOutline
} from 'ionicons/icons';
import { AuthService } from '../../../services/auth.service';
import { JobService } from '../../../services/job.service';

@Component({
  selector: 'app-admin-post',
  templateUrl: './admin-post.page.html',
  styleUrls: ['./admin-post.page.scss'],
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    IonContent, IonButton, IonInput, IonTextarea,
    IonIcon, IonSpinner
  ]
})
export class AdminPostPage implements OnInit {
  isSubmitting = false;
  showForm = false;
  isEditMode = false;
  editingPostId: string | null = null;
  activePage = 'post';
  myPosts: any[] = [];

  newResponsibility = '';
  newRequiredSkill = '';
  newRequirement = '';

  benefitOptions = [
    'SSS', 'PhilHealth', 'Pag-IBIG', 'HMO / Health Insurance',
    '13th Month Pay', 'Overtime Pay', 'Service Charge',
    'Free Meals', 'Uniform', 'Transportation Allowance',
    'Paid Leaves', 'Staff Housing', 'Commission'
  ];

  form = this.emptyForm();

  constructor(
    private authService: AuthService,
    private jobService: JobService,
    private router: Router,
    private toastCtrl: ToastController
  ) {
    addIcons({ addOutline, addCircleOutline, closeOutline, trashOutline, createOutline, sendOutline, businessOutline });
  }

  ngOnInit() { this.loadMyPosts(); }

  emptyForm() {
    return {
      jobTitle: '', companyName: '', location: '',
      employmentType: '', workSetup: '', industry: '',
      vacancies: '', urgency: 'normal',
      salaryMin: '', salaryMax: '',
      benefits: [] as string[], otherBenefits: '',
      description: '',
      responsibilities: [] as string[],
      educationRequired: '', experienceRequired: 'fresh_graduate',
      ageRequirement: '', genderPreference: 'any',
      requiredSkills: [] as string[],
      otherRequirements: [] as string[],
      howToApply: 'in_app', walkInSchedule: '',
      applicationEmail: '', applicationPhone: '',
      deadline: '', additionalNotes: ''
    };
  }

  async loadMyPosts() {
    try {
      const user = await this.authService.getCurrentUser();
      if (!user) return;
      this.myPosts = await this.jobService.getMyPosts(user.id);
    } catch (err) { console.error(err); }
  }

  openForm() {
    this.form = this.emptyForm();
    this.isEditMode = false;
    this.editingPostId = null;
    this.showForm = true;
    setTimeout(() => window.scrollTo({ top: 9999, behavior: 'smooth' }), 100);
  }

  editPost(post: any) {
    this.isEditMode = true;
    this.editingPostId = post.id;
    this.form = {
      jobTitle: post.job_title || '',
      companyName: post.company_name || '',
      location: post.location || '',
      employmentType: post.employment_type || '',
      workSetup: post.work_setup || '',
      industry: post.industry || '',
      vacancies: post.vacancies || '',
      urgency: post.urgency || 'normal',
      salaryMin: post.salary_min || '',
      salaryMax: post.salary_max || '',
      benefits: post.benefits || [],
      otherBenefits: post.other_benefits || '',
      description: post.description || '',
      responsibilities: post.responsibilities || [],
      educationRequired: post.education_required || '',
      experienceRequired: post.experience_required || 'fresh_graduate',
      ageRequirement: post.age_requirement || '',
      genderPreference: post.gender_preference || 'any',
      requiredSkills: post.required_skills || [],
      otherRequirements: post.other_requirements || [],
      howToApply: post.how_to_apply || 'in_app',
      walkInSchedule: post.walk_in_schedule || '',
      applicationEmail: post.application_email || '',
      applicationPhone: post.application_phone || '',
      deadline: post.deadline || '',
      additionalNotes: post.additional_notes || ''
    };
    this.showForm = true;
  }

  closeForm() {
    this.showForm = false;
    this.isEditMode = false;
    this.editingPostId = null;
    this.form = this.emptyForm();
  }

  toggleBenefit(b: string) {
    const idx = this.form.benefits.indexOf(b);
    if (idx >= 0) this.form.benefits.splice(idx, 1);
    else this.form.benefits.push(b);
  }

  addResponsibility() {
    const v = this.newResponsibility.trim();
    if (v) { this.form.responsibilities.push(v); this.newResponsibility = ''; }
  }
  removeResponsibility(i: number) { this.form.responsibilities.splice(i, 1); }

  addRequiredSkill() {
    const v = this.newRequiredSkill.trim();
    if (v && !this.form.requiredSkills.includes(v)) { this.form.requiredSkills.push(v); this.newRequiredSkill = ''; }
  }
  removeRequiredSkill(i: number) { this.form.requiredSkills.splice(i, 1); }

  addRequirement() {
    const v = this.newRequirement.trim();
    if (v) { this.form.otherRequirements.push(v); this.newRequirement = ''; }
  }
  removeRequirement(i: number) { this.form.otherRequirements.splice(i, 1); }

  async submitPost() {
    if (!this.form.jobTitle || !this.form.companyName || !this.form.location ||
        !this.form.employmentType || !this.form.workSetup || !this.form.description) {
      this.showToast('Please fill in all required fields', 'warning'); return;
    }

    this.isSubmitting = true;
    try {
      const user = await this.authService.getCurrentUser();
      if (!user) return;

      const payload = {
        employer_id: user.id,
        job_title: this.form.jobTitle,
        company_name: this.form.companyName,
        location: this.form.location,
        employment_type: this.form.employmentType,
        work_setup: this.form.workSetup,
        industry: this.form.industry,
        vacancies: this.form.vacancies ? Number(this.form.vacancies) : null,
        urgency: this.form.urgency,
        salary_min: this.form.salaryMin ? Number(this.form.salaryMin) : null,
        salary_max: this.form.salaryMax ? Number(this.form.salaryMax) : null,
        benefits: this.form.benefits,
        other_benefits: this.form.otherBenefits,
        description: this.form.description,
        responsibilities: this.form.responsibilities,
        education_required: this.form.educationRequired,
        experience_required: this.form.experienceRequired,
        age_requirement: this.form.ageRequirement,
        gender_preference: this.form.genderPreference,
        required_skills: this.form.requiredSkills,
        other_requirements: this.form.otherRequirements,
        how_to_apply: this.form.howToApply,
        walk_in_schedule: this.form.walkInSchedule,
        application_email: this.form.applicationEmail,
        application_phone: this.form.applicationPhone,
        deadline: this.form.deadline || null,
        additional_notes: this.form.additionalNotes,
        status: 'active'
      };

      if (this.isEditMode && this.editingPostId) {
        await this.jobService.updatePost(this.editingPostId, payload);
        this.showToast('Job post updated!', 'success');
      } else {
        await this.jobService.createPost(payload);
        this.showToast('Job post published!', 'success');
      }

      await this.loadMyPosts();
      this.closeForm();
    } catch (err: any) {
      this.showToast(err.message || 'Failed to publish', 'danger');
    } finally {
      this.isSubmitting = false;
    }
  }

  async deletePost(id: string) {
    try {
      await this.jobService.deletePost(id);
      await this.loadMyPosts();
      this.showToast('Job post deleted', 'success');
    } catch (err: any) {
      this.showToast(err.message || 'Failed to delete', 'danger');
    }
  }

  goTo(page: string) {
    this.activePage = page === 'admin/post' ? 'post' : 'profile';
    this.router.navigateByUrl('/' + page);
  }

  formatLabel(value: string): string {
    if (!value) return '';
    return value.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  }

  formatSalary(amount: number): string {
    return Number(amount).toLocaleString('en-PH');
  }

  formatTimeAgo(dateStr: string): string {
    if (!dateStr) return '';
    const diff = Date.now() - new Date(dateStr).getTime();
    const days = Math.floor(diff / 86400000);
    if (days === 0) return 'today';
    if (days === 1) return 'yesterday';
    if (days < 7) return `${days} days ago`;
    if (days < 30) return `${Math.floor(days / 7)} week(s) ago`;
    return `${Math.floor(days / 30)} month(s) ago`;
  }

  async showToast(msg: string, color: string) {
    const t = await this.toastCtrl.create({ message: msg, duration: 3000, color, position: 'top' });
    await t.present();
  }
}