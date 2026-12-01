import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { Thesis } from '@models/thesis';
import { SupabaseService } from '@services/supabase.service';
import { UserSessionService } from '@services/user-session.service';
import { compressImage, storageName } from '../../utils/image-compress';

const MAX_PDF_BYTES = 20 * 1024 * 1024;
const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];

@Component({
  selector: 'app-thesis-form',
  templateUrl: './thesis-form.component.html',
  styleUrls: ['./thesis-form.component.css']
})
export class ThesisFormComponent implements OnInit, OnDestroy {
  readonly statuses = ['available', 'ongoing', 'done'];

  thesis = new Thesis();
  loadingThesis = false;
  saving = false;
  savingStep = '';
  errorMessage = '';

  pdfFile: File | null = null;
  pdfError = '';
  imgFile: File | null = null;
  validImgFile = true;
  imgPreview = '';

  constructor(
    private userService: UserSessionService,
    private supabase: SupabaseService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  async ngOnInit() {
    this.thesis.status = 'available';
    const id = this.route.snapshot.queryParamMap.get('id');
    if (id) {
      this.loadingThesis = true;
      try {
        const existing = await this.supabase.getThesis(id);
        if (existing) {
          this.thesis = existing;
          this.thesis.status = existing.status || 'available';
        }
      } catch (err) {
        this.errorMessage = 'Unable to load this thesis.';
        console.error(err);
      } finally {
        this.loadingThesis = false;
      }
    } else {
      const user = this.userService.getCurrentUser();
      this.thesis.author = user.name ?? '';
      this.thesis.email = user.email ?? '';
    }
  }

  ngOnDestroy() {
    if (this.imgPreview) {
      URL.revokeObjectURL(this.imgPreview);
    }
  }

  canSubmit(formValid: boolean): boolean {
    return formValid && (this.thesis.bachelor || this.thesis.master) && this.validImgFile && !this.pdfError &&
      (!!this.pdfFile || !!this.thesis.pdfRef);
  }

  onPDFChange(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0] ?? null;
    this.pdfFile = null;
    this.pdfError = '';
    if (!file) {
      return;
    }
    if (file.type !== 'application/pdf') {
      this.pdfError = 'The file must be a PDF.';
    } else if (file.size > MAX_PDF_BYTES) {
      this.pdfError = 'The PDF must be smaller than 20 MB.';
    } else {
      this.pdfFile = file;
    }
  }

  onImgChange(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0] ?? null;
    if (this.imgPreview) {
      URL.revokeObjectURL(this.imgPreview);
      this.imgPreview = '';
    }
    this.imgFile = null;
    this.validImgFile = true;
    if (!file) {
      return;
    }
    if (!IMAGE_TYPES.includes(file.type)) {
      this.validImgFile = false;
      return;
    }
    this.imgFile = file;
    this.imgPreview = URL.createObjectURL(file);
  }

  private today(): string {
    const d = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
  }

  async onSubmit() {
    if (this.saving || !this.canSubmit(true)) {
      return;
    }
    this.saving = true;
    this.errorMessage = '';
    try {
      if (this.imgFile) {
        this.savingStep = 'Optimizing picture...';
        const { blob, ext } = await compressImage(this.imgFile);
        this.savingStep = 'Uploading picture...';
        this.thesis.imgRef = await this.supabase.uploadFile(blob, 'img/', storageName(this.imgFile.name, ext));
      }
      if (this.pdfFile) {
        this.savingStep = 'Uploading PDF...';
        this.thesis.pdfRef = await this.supabase.uploadFile(this.pdfFile, 'pdf/', storageName(this.pdfFile.name, 'pdf'));
      }
      this.savingStep = 'Saving...';
      this.thesis.date = this.today();
      if (!this.thesis.id) {
        await this.supabase.insertThesis(this.thesis);
      } else {
        await this.supabase.updateThesis(this.thesis.id, this.thesis);
      }
      this.router.navigate(['/thesis-proposals']);
    } catch (error) {
      console.error('Failed to save thesis proposal', error);
      this.errorMessage = 'Saving failed. Please try again.';
    } finally {
      this.saving = false;
    }
  }
}
