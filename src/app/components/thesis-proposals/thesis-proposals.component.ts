import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnDestroy, OnInit, TemplateRef } from '@angular/core';
import { Router } from '@angular/router';
import { NgbModal, NgbModalOptions } from '@ng-bootstrap/ng-bootstrap';
import { faEnvelope, faFilePdf, faPenToSquare, faTrashCan } from '@fortawesome/free-regular-svg-icons';
import { faPlus, faWandMagicSparkles } from '@fortawesome/free-solid-svg-icons';
import { Subject, distinctUntilChanged, switchMap, takeUntil } from 'rxjs';

import { Thesis } from '@models/thesis';
import { SupabaseService } from '@services/supabase.service';
import { UserSessionService } from '@services/user-session.service';
import { compressImage, storageName } from '../../utils/image-compress';

type Filter = 'All' | 'Bachelor' | 'Master';

const STATUS_ORDER: Record<string, number> = { available: 0, ongoing: 1, done: 2 };
const DESCRIPTION_PREVIEW_CHARS = 140;
/** Images above this size are re-encoded by the admin "optimize images" action */
const HEAVY_IMAGE_BYTES = 250 * 1024;

@Component({
  selector: 'app-thesis-proposals',
  templateUrl: './thesis-proposals.component.html',
  styleUrls: ['./thesis-proposals.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ThesisProposalsComponent implements OnInit, OnDestroy {
  faFilePdf = faFilePdf;
  faPenToSquare = faPenToSquare;
  faTrashCan = faTrashCan;
  faPlus = faPlus;
  faEnvelope = faEnvelope;
  faWand = faWandMagicSparkles;

  readonly placeholderImg = 'assets/web/banner/silicon-m-800.webp';
  readonly skeletons = [0, 1, 2];
  readonly previewChars = DESCRIPTION_PREVIEW_CHARS;

  isLogged = false;
  loading = true;
  loadError = false;
  thesis: Thesis[] = [];
  filteredThesis: Thesis[] = [];
  filterSelection: Filter = 'All';
  expanded = new Set<string>();
  /** theses whose picture is shown whole (object-fit: contain) */
  contain = new Set<string>();
  optimizing = false;
  optimizeMessage = '';

  private destroyed$ = new Subject<void>();
  private modalOptions: NgbModalOptions = { backdrop: 'static', keyboard: false, centered: true };

  constructor(
    private userService: UserSessionService,
    private supabase: SupabaseService,
    private router: Router,
    private modalService: NgbModal,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.userService.loggedSubject
      .pipe(
        distinctUntilChanged(),
        switchMap(isLogged => {
          this.isLogged = isLogged;
          this.cdr.markForCheck();
          // Realtime updates are only useful for admins editing the list
          return this.supabase.watchTheses(isLogged);
        }),
        takeUntil(this.destroyed$)
      )
      .subscribe({
        next: data => {
          this.thesis = this.prepare(data);
          this.applyFilter();
          this.loading = false;
          this.loadError = false;
          this.cdr.markForCheck();
        },
        error: err => {
          console.error('Unable to load thesis proposals', err);
          this.loading = false;
          this.loadError = true;
          this.cdr.markForCheck();
        }
      });
  }

  ngOnDestroy() {
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  private prepare(data: Thesis[]): Thesis[] {
    for (const t of data) {
      t.status = t.status || 'available';
      t.imgUrl = t.imgRef ? this.supabase.getPublicUrl(t.imgRef) : '';
      t.pdfUrl = t.pdfRef ? this.supabase.getPublicUrl(t.pdfRef) : '';
    }
    // Available first, then ongoing, then done; newest first inside each group
    return data.sort((a, b) =>
      (STATUS_ORDER[a.status] ?? 0) - (STATUS_ORDER[b.status] ?? 0) ||
      this.dateKey(b.date).localeCompare(this.dateKey(a.date))
    );
  }

  /** dd/mm/yyyy -> yyyymmdd for sorting */
  private dateKey(date: string): string {
    const [d = '', m = '', y = ''] = (date || '').split('/');
    return y + m.padStart(2, '0') + d.padStart(2, '0');
  }

  filterThesis(type: Filter) {
    this.filterSelection = type;
    this.applyFilter();
  }

  private applyFilter() {
    const type = this.filterSelection;
    this.filteredThesis =
      type === 'Bachelor' ? this.thesis.filter(t => t.bachelor) :
      type === 'Master' ? this.thesis.filter(t => t.master) :
      this.thesis;
  }

  /** Crop photos to fill the frame; show diagrams/logos with a very different shape whole */
  onImgLoad(e: Event, t: Thesis) {
    const img = e.target as HTMLImageElement;
    const box = img.parentElement?.getBoundingClientRect();
    if (!img.naturalWidth || !box?.height) {
      return;
    }
    const ratio = (img.naturalWidth / img.naturalHeight) / (box.width / box.height);
    const fitsWell = ratio > 0.75 && ratio < 1.35;
    if (!fitsWell && !this.contain.has(t.id)) {
      this.contain.add(t.id);
      this.cdr.markForCheck();
    }
  }

  toggle(t: Thesis) {
    this.expanded.has(t.id) ? this.expanded.delete(t.id) : this.expanded.add(t.id);
  }

  trackById(_: number, t: Thesis) {
    return t.id;
  }

  mailto(t: Thesis): string {
    return `mailto:${t.email}?subject=${encodeURIComponent('Richiesta tesi "' + t.title + '"')}`;
  }

  hue(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    return Math.abs(hash) % 360;
  }

  editThesis(t: Thesis) {
    this.router.navigate(['thesis-proposals/thesis-form'], { queryParams: { id: t.id } });
  }

  openModal(modal: TemplateRef<unknown>, t: Thesis) {
    this.modalService.open(modal, this.modalOptions).result.then(
      confirmed => confirmed && this.deleteThesis(t),
      () => {}
    );
  }

  private async deleteThesis(t: Thesis) {
    for (const ref of [t.pdfRef, t.imgRef]) {
      if (ref) {
        try {
          await this.supabase.deleteFile(ref);
        } catch {
          console.warn('File delete unsuccessful:', ref);
        }
      }
    }
    try {
      await this.supabase.deleteThesis(t.id);
    } catch (err) {
      console.error('Thesis delete unsuccessful', err);
    }
  }

  /**
   * Admin tool: re-encodes heavy thesis images (photos straight from a phone, large PNGs)
   * as 1200 px WebP and points the thesis to the new file. Originals are left in the bucket.
   */
  async optimizeImages() {
    if (this.optimizing) {
      return;
    }
    this.optimizing = true;
    let done = 0;
    let saved = 0;
    const candidates = this.thesis.filter(t => t.imgRef && !t.imgRef.endsWith('.webp'));
    try {
      for (const [i, t] of candidates.entries()) {
        this.optimizeMessage = `Checking image ${i + 1}/${candidates.length}...`;
        this.cdr.markForCheck();
        try {
          const original = await this.supabase.downloadBlob(t.imgRef);
          if (original.size < HEAVY_IMAGE_BYTES) {
            continue;
          }
          const { blob, ext } = await compressImage(original);
          if (blob === original) {
            continue;
          }
          const name = storageName(t.imgRef.split('/').pop() || 'img', ext);
          const ref = await this.supabase.uploadFile(blob, 'img/', name);
          await this.supabase.updateImageRef(t.id, ref);
          saved += original.size - blob.size;
          done++;
        } catch (err) {
          console.warn('Could not optimize', t.imgRef, err);
        }
      }
      this.optimizeMessage = done
        ? `Optimized ${done} image(s), ${(saved / 1048576).toFixed(1)} MB saved per page view. Reload to see the change.`
        : 'All images are already light.';
    } finally {
      this.optimizing = false;
      this.cdr.markForCheck();
    }
  }
}
