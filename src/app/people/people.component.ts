import { Component, OnInit } from '@angular/core';
import { TrendingService } from '../trending.service';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-people',
  templateUrl: './people.component.html',
  styleUrls: ['./people.component.scss'],
})
export class PeopleComponent implements OnInit {
  constructor(private _TrendingService: TrendingService) {}

  imgPrifix: string = 'https://image.tmdb.org/t/p/w500';
  trendingPeople: any[] = [];
  currentPage: number = 1;
  isLoading: boolean = false;

  changePage(page: number): void {
    this.currentPage = page;
    this.getTrendingPeople(this.currentPage);
  }

  getNextPage(): void {
    this.currentPage++;
    this.getTrendingPeople(this.currentPage);
  }

  getPrviousPage(): void {
    if (this.currentPage == 1) {
      return;
    }

    this.currentPage--;
    this.getTrendingPeople(this.currentPage);
  }

  getTrendingPeople(pageNum: any): void {
    this.isLoading = true;
    this._TrendingService
      .getTrending('person', pageNum)
      .pipe(finalize(() => this.isLoading = false))
      .subscribe((response) => {
        this.trendingPeople = response.results;
      });
  }

  ngOnInit(): void {
    this.getTrendingPeople(1);
  }
}