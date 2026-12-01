import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

/** Page header image. Responsive sources: a centre crop on phones, wide image on desktop. */
@Component({
  selector: 'app-banner',
  templateUrl: './banner.component.html',
  styleUrls: ['./banner.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BannerComponent {
  /** 'tall' is used on the home page, 'short' everywhere else */
  @Input() size: 'tall' | 'short' = 'short';
}
