// src/services/job.service.ts

import { Injectable } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://ukftejawzntopxswitmy.supabase.co';
const SUPABASE_KEY = 'sb_publishable_DrM0gpmTR1l6GRqNaFiXOg_JUVZJluV';

@Injectable({ providedIn: 'root' })
export class JobService {
  private supabase: SupabaseClient;

  constructor() {
    this.supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
  }

  // ── Create job post ────────────────
  async createPost(data: any) {
    const { error } = await this.supabase.from('job_posts').insert(data);
    if (error) throw new Error(error.message);
  }

  // ── Update job post ────────────────
  async updatePost(id: string, data: any) {
    const { error } = await this.supabase.from('job_posts').update(data).eq('id', id);
    if (error) throw new Error(error.message);
  }

  // ── Delete job post ────────────────
  async deletePost(id: string) {
    const { error } = await this.supabase.from('job_posts').delete().eq('id', id);
    if (error) throw new Error(error.message);
  }

  // ── Get employer's own posts ───────
  async getMyPosts(employerId: string) {
    const { data, error } = await this.supabase
      .from('job_posts')
      .select('*')
      .eq('employer_id', employerId)
      .order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return data || [];
  }

  // ── Get all active posts (for users) ──
  async getAllActivePosts(filters?: {
  industry?: string;
  employmentType?: string;
  workSetup?: string;
  search?: string;
}) {
  let query = this.supabase
    .from('job_posts')
    .select('*')   // ← just select all columns, no join
    .eq('status', 'active')
    .order('created_at', { ascending: false });

    if (filters?.industry) query = query.eq('industry', filters.industry);
    if (filters?.employmentType) query = query.eq('employment_type', filters.employmentType);
    if (filters?.workSetup) query = query.eq('work_setup', filters.workSetup);
    if (filters?.search) query = query.ilike('job_title', `%${filters.search}%`);

    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return data || [];
  }

  // ── Get single post by ID ──────────
  async getPostById(id: string) {
    const { data, error } = await this.supabase
      .from('job_posts')
      .select('*')
      .eq('id', id)
      .single();
    if (error) throw new Error(error.message);
    return data;
  }
}