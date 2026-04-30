import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { mailOutline, callOutline, walkOutline } from 'ionicons/icons';

import {
  IonContent, IonButton, IonInput, IonIcon,
  ToastController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  searchOutline, closeOutline, closeCircleOutline,
  locationOutline, cashOutline, bookmarkOutline, bookmark,
  briefcaseOutline, homeOutline, peopleOutline, calendarOutline,
  swapVerticalOutline, sendOutline, personOutline
} from 'ionicons/icons';
import { JobService } from '../../../services/job.service';

@Component({
  selector: 'app-user-find',
  templateUrl: './user-find.page.html',
  styleUrls: ['./user-find.page.scss'],
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    IonContent, IonButton, IonInput, IonIcon
  ]
})
export class UserFindPage implements OnInit {
  isLoading = true;
  isScrolled = false;
  activePage = 'find';

  allJobs: any[] = [];
  filteredJobs: any[] = [];
  savedJobIds: string[] = [];
  selectedJob: any = null;

  searchQuery = '';
  activeFilter = 'all';
  sortBy = 'newest';
  totalJobs = 0;

  private searchTimeout: any;

  constructor(
    private jobService: JobService,
    private router: Router,
    private toastCtrl: ToastController
  ) {
    addIcons({
      searchOutline, closeOutline, closeCircleOutline,
      locationOutline, cashOutline, bookmarkOutline, bookmark,
      briefcaseOutline, homeOutline, peopleOutline, calendarOutline,
      swapVerticalOutline, sendOutline, personOutline,
      mailOutline, callOutline, walkOutline
    });
  }

  ngOnInit() {
    this.loadJobs();
    this.loadSavedJobs();
  }

  async loadJobs() {
  this.isLoading = true;
  try {
    this.allJobs = await this.jobService.getAllActivePosts();
    console.log('Jobs loaded:', this.allJobs); // ADD THIS
    console.log('Jobs count:', this.allJobs.length); // ADD THIS
    this.totalJobs = this.allJobs.length;
    this.applyFilters();
  } catch (err) {
    console.error('Error loading jobs:', err); // ADD THIS
  } finally {
    this.isLoading = false;
  }
}

  loadSavedJobs() {
    const saved = localStorage.getItem('savedJobs');
    this.savedJobIds = saved ? JSON.parse(saved) : [];
  }

  onSearchInput() {
    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => this.applyFilters(), 400);
  }

  searchJobs() {
    clearTimeout(this.searchTimeout);
    this.applyFilters();
  }

  clearSearch() {
    this.searchQuery = '';
    this.activeFilter = 'all';
    this.applyFilters();
  }

  setFilter(filter: string) {
    this.activeFilter = filter;
    this.applyFilters();
  }

  toggleSort() {
    this.sortBy = this.sortBy === 'newest' ? 'oldest' : 'newest';
    this.applyFilters();
  }

  applyFilters() {
    let results = [...this.allJobs];

    // Search by keyword
    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase().trim();
      results = results.filter(job =>
        job.job_title?.toLowerCase().includes(q) ||
        job.company_name?.toLowerCase().includes(q) ||
        job.description?.toLowerCase().includes(q) ||
        job.location?.toLowerCase().includes(q) ||
        job.industry?.toLowerCase().includes(q) ||
        job.required_skills?.some((s: string) => s.toLowerCase().includes(q))
      );
    }

    // Filter by employment type or work setup
    if (this.activeFilter !== 'all') {
      results = results.filter(job =>
        job.employment_type === this.activeFilter ||
        job.work_setup === this.activeFilter
      );
    }

    // Sort
    results.sort((a, b) => {
      const dateA = new Date(a.created_at).getTime();
      const dateB = new Date(b.created_at).getTime();
      return this.sortBy === 'newest' ? dateB - dateA : dateA - dateB;
    });

    // Urgent/ASAP jobs float to top
    results.sort((a, b) => {
      const urgencyOrder: any = { asap: 0, urgent: 1, normal: 2 };
      return (urgencyOrder[a.urgency] ?? 2) - (urgencyOrder[b.urgency] ?? 2);
    });

    this.filteredJobs = results;
  }

  openJob(job: any) { this.selectedJob = job; }
  closeJob() { this.selectedJob = null; }

  toggleSave(job: any, event: Event) {
    event.stopPropagation();
    const idx = this.savedJobIds.indexOf(job.id);
    if (idx >= 0) {
      this.savedJobIds.splice(idx, 1);
      this.showToast('Job removed from saved', 'medium');
    } else {
      this.savedJobIds.push(job.id);
      this.showToast('Job saved!', 'success');
    }
    localStorage.setItem('savedJobs', JSON.stringify(this.savedJobIds));
  }

  isSaved(jobId: string): boolean {
    return this.savedJobIds.includes(jobId);
  }
async applyNow(job: any) {
  if (job.how_to_apply === 'in_app') {
    this.showToast('Application feature coming soon!', 'primary');

  } else if (job.how_to_apply === 'email') {
    const subject = encodeURIComponent(`Job Application - ${job.job_title}`);
    const body = encodeURIComponent(`Hello,\n\nI am interested in applying for the ${job.job_title} position at ${job.company_name}.\n\nThank you.`);
    window.open(`mailto:${job.application_email}?subject=${subject}&body=${body}`, '_blank');

  } else if (job.how_to_apply === 'call') {
    window.open(`tel:${job.application_phone}`, '_blank');

  } else if (job.how_to_apply === 'walk_in') {
    this.showToast(`Walk-in: ${job.walk_in_schedule || 'Check with employer'}`, 'primary');
  }
}

  onScroll(event: any) {
    this.isScrolled = event.detail.scrollTop > 80;
  }

  goTo(page: string) {
    this.activePage = page === 'user/find' ? 'find' : 'profile';
    this.router.navigateByUrl('/' + page);
  }

  getCompanyInitials(name: string): string {
    if (!name) return '?';
    return name.split(' ').map((w: string) => w[0]).slice(0, 2).join('').toUpperCase();
  }

  getSetupClass(setup: string): string {
    const map: any = { remote: 'setup-remote', hybrid: 'setup-hybrid', on_site: 'setup-onsite' };
    return map[setup] || '';
  }

  formatLabel(value: string): string {
    if (!value) return '';
    return value.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  }

  formatSalary(amount: number): string {
    return Number(amount).toLocaleString('en-PH');
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  formatTimeAgo(dateStr: string): string {
    if (!dateStr) return '';
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    if (mins < 60) return `${mins}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days} days ago`;
    return this.formatDate(dateStr);
  }

  async showToast(msg: string, color: string) {
    const t = await this.toastCtrl.create({ message: msg, duration: 3000, color, position: 'top' });
    await t.present();
  }
}