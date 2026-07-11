import { Component, OnInit } from '@angular/core';
import { finalize, forkJoin } from 'rxjs';
import { TrendingService } from '../trending.service';

@Component({
  selector: 'app-watchlist',
  templateUrl: './watchlist.component.html',
  styleUrls: ['./watchlist.component.scss'],
})
export class WatchlistComponent implements OnInit {
  constructor(private _TrendingService: TrendingService) { }

  imgPrifix: string = 'https://image.tmdb.org/t/p/w500';
  watchlistMovies: any[] = [];
  watchlistTv: any[] = [];
  isLoading: boolean = false;
  error: string = '';

  ngOnInit(): void {
    this.getWatchlist();
  }

  getWatchlist(): void {
    this.isLoading = true;
    this.error = '';

    forkJoin({
      movies: this._TrendingService.getWatchlistMovies(),
      tv: this._TrendingService.getWatchlistTv(),
    })
      .pipe(finalize(() => this.isLoading = false))
      .subscribe({
        next: (response) => {
          this.watchlistMovies = response.movies.results || [];
          this.watchlistTv = response.tv.results || [];
        },
        error: (error) => {
          this.error = error.error?.status_message || error.message || 'Could not load watchlist';
        },
      });
  }
}