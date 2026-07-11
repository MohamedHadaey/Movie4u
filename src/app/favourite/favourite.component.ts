import { Component, OnInit } from '@angular/core';
import { finalize, forkJoin } from 'rxjs';
import { TrendingService } from '../trending.service';

@Component({
  selector: 'app-favourite',
  templateUrl: './favourite.component.html',
  styleUrls: ['./favourite.component.scss'],
})
export class FavouriteComponent implements OnInit {
  constructor(private _TrendingService: TrendingService) { }

  imgPrifix: string = 'https://image.tmdb.org/t/p/w500';
  favoriteMovies: any[] = [];
  favoriteTv: any[] = [];
  isLoading: boolean = false;
  error: string = '';

  ngOnInit(): void {
    this.getFavorites();
  }

  getFavorites(): void {
    this.isLoading = true;
    this.error = '';

    forkJoin({
      movies: this._TrendingService.getFavoriteMovies(),
      tv: this._TrendingService.getFavoriteTv(),
    })
      .pipe(finalize(() => this.isLoading = false))
      .subscribe({
        next: (response) => {
          this.favoriteMovies = response.movies.results || [];
          this.favoriteTv = response.tv.results || [];
        },
        error: (error) => {
          this.error = error.error?.status_message || error.message || 'Could not load favourites';
        },
      });
  }
}