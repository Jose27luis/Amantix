import { ChangeDetectionStrategy, Component, ViewEncapsulation, input } from '@angular/core';

@Component({
  selector: 'app-news-html',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './news-html.component.html',
  styleUrl: './news-html.component.css',
})
export class NewsHtmlComponent {
  readonly html = input.required<string>();
}
