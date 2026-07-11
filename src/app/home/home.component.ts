import { Component, OnInit } from '@angular/core';
import { TrendingService } from '../trending.service';
import { Router } from '@angular/router';
import { forkJoin, finalize } from 'rxjs';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
})
export class HomeComponent implements OnInit {
  constructor(
    private _TrendingService: TrendingService,
    private _Router: Router
  ) {}

  imgPrifix: string = 'https://image.tmdb.org/t/p/w500';
  trendingMovies: any[] = [];
  trendingTvShows: any[] = [];
  trendingPeople: any[] = [];
  error: string = '';
  isLoading: boolean = false;

  toMovies(): void {
    this._Router.navigate(['/movies']);
  }

  toTvShows(): void {
    this._Router.navigate(['/tvshows']);
  }

  toPeople(): void {
    this._Router.navigate(['/people']);
  }

  getHomeTrending(): void {
    this.isLoading = true;
    forkJoin({
      movies: this._TrendingService.getTrending('movie', 1),
      tvShows: this._TrendingService.getTrending('tv', 1),
      people: this._TrendingService.getTrending('person', 1),
    })
      .pipe(finalize(() => this.isLoading = false))
      .subscribe({
        next: (response) => {
          this.trendingMovies = response.movies.results.slice(0, 10);
          this.trendingTvShows = response.tvShows.results.slice(0, 10);
          this.trendingPeople = response.people.results.slice(0, 10);
        },
        error: (err) => {
          this.error = err.message;
        },
      });
  }

  ngOnInit(): void {
    this.getHomeTrending();
  }
}