import { Component, OnInit } from '@angular/core';
import { TrendingService } from '../trending.service';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-tvshows',
  templateUrl: './tvshows.component.html',
  styleUrls: ['./tvshows.component.scss'],
})
export class TvshowsComponent implements OnInit {
  constructor(private _TrendingService: TrendingService) {}

  imgPrifix: string = 'https://image.tmdb.org/t/p/w500';
  trendingTvShows: any[] = [];
  currentPage: number = 1;
  isLoading: boolean = false;

  changePage(page: number): void {
    this.currentPage = page;
    this.getTrendingTvShows(this.currentPage);
  }

  getNextPage(): void {
    this.currentPage++;
    this.getTrendingTvShows(this.currentPage);
  }

  getPrviousPage(): void {
    if (this.currentPage == 1) {
      return;
    }

    this.currentPage--;
    this.getTrendingTvShows(this.currentPage);
  }

  getTrendingTvShows(pageNum: any): void {
    this.isLoading = true;
    this._TrendingService
      .getTrending('tv', pageNum)
      .pipe(finalize(() => this.isLoading = false))
      .subscribe((response) => {
        this.trendingTvShows = response.results;
      });
  }

  ngOnInit(): void {
    this.getTrendingTvShows(1);
  }
}