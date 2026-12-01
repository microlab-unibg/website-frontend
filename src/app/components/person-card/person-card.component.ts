import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { Person } from '@components/people-carousel/people-carousel.component';

@Component({
  selector: 'app-person-card',
  templateUrl: './person-card.component.html',
  styleUrls: ['./person-card.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PersonCardComponent {
  @Input() personInfo!: Person;

  open() {
    if (this.personInfo.page_link) {
      window.open(this.personInfo.page_link, '_blank', 'noopener');
    }
  }
}
