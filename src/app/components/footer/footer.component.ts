import { ChangeDetectionStrategy, Component } from '@angular/core';
import { faGithub, faResearchgate, faYoutube } from '@fortawesome/free-brands-svg-icons';
import { faEnvelope } from '@fortawesome/free-regular-svg-icons';

@Component({
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FooterComponent {
  readonly faResearchgate = faResearchgate;
  readonly faEnvelope = faEnvelope;
  readonly faGithub = faGithub;
  readonly faYoutube = faYoutube;
  readonly year = new Date().getFullYear();
}
