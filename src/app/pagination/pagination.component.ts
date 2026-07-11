import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-pagination',
  templateUrl: './pagination.component.html',
  styleUrls: ['./pagination.component.scss'],
})
export class PaginationComponent {
  @Input() currentPage: number = 1;
  @Output() pageChange = new EventEmitter<number>();
  @Output() previous = new EventEmitter<void>();
  @Output() next = new EventEmitter<void>();

  selectPage(page: number): void {
    this.pageChange.emit(page);
  }

  previousPage(): void {
    if (this.currentPage === 1) {
      return;
    }

    this.previous.emit();
  }

  nextPage(): void {
    this.next.emit();
  }
}