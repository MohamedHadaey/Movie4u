import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';

@Component({
  selector: 'app-poster-image',
  templateUrl: './poster-image.component.html',
  styleUrls: ['./poster-image.component.scss'],
})
export class PosterImageComponent implements OnChanges {
  @Input() src: string = '';
  @Input() alt: string = '';
  @Input() imageClass: string = 'img-fluid';

  isLoaded: boolean = false;
  isErrored: boolean = false;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['src']) {
      this.isLoaded = false;
      this.isErrored = !this.src;
    }
  }

  onLoad(): void {
    this.isLoaded = true;
    this.isErrored = false;
  }

  onError(): void {
    this.isLoaded = false;
    this.isErrored = true;
  }
}