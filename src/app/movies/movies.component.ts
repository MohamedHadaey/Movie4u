import { Component, OnInit } from '@angular/core';
import { TrendingService } from '../trending.service';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-movies',
  templateUrl: './movies.component.html',
  styleUrls: ['./movies.component.scss'],
})
export class MoviesComponent implements OnInit {
  constructor(private _TrendingService: TrendingService) {}

  imgPrifix: string = 'https://image.tmdb.org/t/p/w500';
  trendingMovies: any[] = [];
  currentPage: number = 1;
  isLoading: boolean = false;

  changePage(page: number): void {
    this.currentPage = page;
    this.getTrendingMovies(this.currentPage);
  }

  getNextPage(): void {
    this.currentPage++;
    this.getTrendingMovies(this.currentPage);
  }

  getPrviousPage(): void {
    if (this.currentPage == 1) {
      return;
    }

    this.currentPage--;
    this.getTrendingMovies(this.currentPage);
  }

  getTrendingMovies(pageNum: any): void {
    this.isLoading = true;
    this._TrendingService
      .getTrending('movie', pageNum)
      .pipe(finalize(() => this.isLoading = false))
      .subscribe((response) => {
        this.trendingMovies = response.results;
      });
  }

  ngOnInit(): void {
    this.getTrendingMovies(1);
  }
}