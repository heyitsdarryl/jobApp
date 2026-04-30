// src/services/auth.service.ts — COMPLETE UPDATED VERSION

import { Injectable } from '@angular/core';
import { createClient, SupabaseClient, User } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://ukftejawzntopxswitmy.supabase.co';
const SUPABASE_KEY = 'sb_publishable_DrM0gpmTR1l6GRqNaFiXOg_JUVZJluV';

export interface AuthResult {
  success: boolean;
  message?: string;
  user?: User;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private supabase: SupabaseClient;

  constructor() {
    this.supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
  }

  async register(data: any): Promise<AuthResult> {
    // 1. Create Supabase Auth user
    const { data: authData, error } = await this.supabase.auth.signUp({
      email: data.email,
      password: data.password
    });
    if (error) return { success: false, message: error.message };

    const userId = authData.user?.id;
    if (!userId) return { success: false, message: 'Registration failed.' };

    // 2. Build shared profile fields
    const profileUpdate: any = {
      full_name: `${data.firstName} ${data.middleName ? data.middleName + ' ' : ''}${data.lastName}`.trim(),
      role: data.role,
      phone: data.phone,
      gender: data.gender,
      date_of_birth: data.dateOfBirth,
      civil_status: data.civilStatus,
      nationality: data.citizenship || data.nationality,
    };

    // ── Job Seeker specific ──────────────────────
    if (data.role === 'user') {
      profileUpdate.address = data.address;
      profileUpdate.place_of_birth = data.placeOfBirth;
      profileUpdate.religion = data.religion;
      profileUpdate.desired_position = data.desiredPosition;
      profileUpdate.employment_type = data.employmentType;
      profileUpdate.expected_salary = data.expectedSalary ? Number(data.expectedSalary) : null;
      profileUpdate.bio = data.bio;
      profileUpdate.languages = data.languages;
      profileUpdate.sss_number = data.sssNumber;
      profileUpdate.philhealth_number = data.philhealthNumber;
      profileUpdate.pagibig_number = data.pagibigNumber;
      profileUpdate.tin_number = data.tinNumber;
      profileUpdate.umid_number = data.umidNumber;
      profileUpdate.voters_id = data.votersId;
      profileUpdate.drivers_license = data.driversLicense;
      profileUpdate.passport_number = data.passportNumber;
      profileUpdate.emergency_name = data.emergencyName;
      profileUpdate.emergency_relation = data.emergencyRelation;
      profileUpdate.emergency_phone = data.emergencyPhone;
    }

    // ── Employer specific ────────────────────────
    if (data.role === 'admin') {
      profileUpdate.address = data.homeAddress;
      profileUpdate.position_in_company = data.position;
      profileUpdate.business_name = data.businessName;
      profileUpdate.business_type = data.businessType;
      profileUpdate.nature_of_business = data.natureOfBusiness;
      profileUpdate.industry = data.industryCategory;
      profileUpdate.business_address = data.businessAddress;
      profileUpdate.municipality = data.municipality;
      profileUpdate.province = data.province;
      profileUpdate.zip_code = data.zipCode;
      profileUpdate.dti_number = data.dtiNumber;
      profileUpdate.sec_number = data.secNumber;
      profileUpdate.mayors_permit = data.mayorsPermit;
      profileUpdate.bir_tin = data.birTin;
      profileUpdate.company_email = data.companyEmail;
      profileUpdate.company_phone = data.companyPhone;
      profileUpdate.facebook_page = data.facebookPage;
    }

    const { error: profileError } = await this.supabase
      .from('profiles').update(profileUpdate).eq('id', userId);
    if (profileError) return { success: false, message: profileError.message };

    // 3. Insert education (job seeker only)
    if (data.role === 'user' && data.education?.length > 0) {
      const eduRows = data.education
        .filter((e: any) => e.level && e.school)
        .map((e: any) => ({ user_id: userId, ...e }));
      if (eduRows.length > 0) await this.supabase.from('user_education').insert(eduRows);
    }

    // 4. Insert experience (job seeker only)
    if (data.role === 'user' && data.experiences?.length > 0) {
      const expRows = data.experiences
        .filter((e: any) => e.position || e.company)
        .map((e: any) => ({ user_id: userId, ...e }));
      if (expRows.length > 0) await this.supabase.from('user_experience').insert(expRows);
    }

    // 5. Insert skills (job seeker only)
    if (data.role === 'user' && data.skills?.length > 0) {
      const skillRows = data.skills.map((s: string) => ({ user_id: userId, skill_name: s }));
      await this.supabase.from('user_skills').insert(skillRows);
    }

    return { success: true, user: authData.user ?? undefined };
  }

  async login(email: string, password: string, role: 'user' | 'admin'): Promise<AuthResult> {
    const { data, error } = await this.supabase.auth.signInWithPassword({ email, password });
    if (error) return { success: false, message: error.message };

    const userId = data.user?.id;
    if (!userId) return { success: false, message: 'Authentication failed.' };

    const { data: profile, error: profileError } = await this.supabase
      .from('profiles').select('role').eq('id', userId).single();

    if (profileError || !profile) {
      await this.supabase.auth.signOut();
      return { success: false, message: 'User profile not found.' };
    }

    if (profile.role !== role) {
      await this.supabase.auth.signOut();
      return {
        success: false,
        message: role === 'admin'
          ? 'You do not have employer privileges.'
          : 'Please use the Employer login tab.'
      };
    }

    return { success: true, user: data.user };
  }

  async logout() {
    await this.supabase.auth.signOut();
  }

  async getCurrentUser(): Promise<User | null> {
    const { data } = await this.supabase.auth.getUser();
    return data?.user ?? null;
  }

  async getSession() {
    const { data } = await this.supabase.auth.getSession();
    return data.session;
  }

  async getUserProfile(userId: string) {
    return await this.supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
  }

  // ── Get full job seeker profile with related tables ──
  async getJobSeekerProfile(userId: string) {
    const [profile, education, experience, skills] = await Promise.all([
      this.supabase.from('profiles').select('*').eq('id', userId).single(),
      this.supabase.from('user_education').select('*').eq('user_id', userId),
      this.supabase.from('user_experience').select('*').eq('user_id', userId),
      this.supabase.from('user_skills').select('*').eq('user_id', userId)
    ]);
    return {
      profile: profile.data,
      education: education.data ?? [],
      experience: experience.data ?? [],
      skills: skills.data ?? []
    };
  }

  // ════════════════════════════════════════════════
// ADD THESE 3 METHODS to your auth.service.ts
// Paste them before the closing } of the class
// ════════════════════════════════════════════════

  // ── Update profile fields ─────────────────────
  async updateProfile(userId: string, data: any) {
    const { error } = await this.supabase
      .from('profiles')
      .update(data)
      .eq('id', userId);
    if (error) throw new Error(error.message);
  }

  // ── Replace all skills ────────────────────────
  async updateSkills(userId: string, skills: string[]) {
    // Delete existing
    await this.supabase.from('user_skills').delete().eq('user_id', userId);
    // Insert new
    if (skills.length > 0) {
      const rows = skills.map(s => ({ user_id: userId, skill_name: s }));
      const { error } = await this.supabase.from('user_skills').insert(rows);
      if (error) throw new Error(error.message);
    }
  }

  // ── Replace all education ─────────────────────
  async updateEducation(userId: string, education: any[]) {
    await this.supabase.from('user_education').delete().eq('user_id', userId);
    if (education.length > 0) {
      const rows = education.map(e => ({
        user_id: userId,
        level: e.level,
        school: e.school,
        course: e.course,
        year_start: e.year_start,
        year_end: e.year_end,
        honors: e.honors
      }));
      const { error } = await this.supabase.from('user_education').insert(rows);
      if (error) throw new Error(error.message);
    }
  }

  // ── Replace all experience ────────────────────
  async updateExperience(userId: string, experience: any[]) {
    await this.supabase.from('user_experience').delete().eq('user_id', userId);
    if (experience.length > 0) {
      const rows = experience.map(e => ({
        user_id: userId,
        position: e.position,
        company: e.company,
        company_address: e.company_address,
        date_start: e.date_start,
        date_end: e.date_end,
        responsibilities: e.responsibilities
      }));
      const { error } = await this.supabase.from('user_experience').insert(rows);
      if (error) throw new Error(error.message);
    }
  }

  // ── Auth state change listener ───────────────────────
  onAuthStateChange(callback: (event: string, session: any) => void) {
    return this.supabase.auth.onAuthStateChange(callback);
  }
}
