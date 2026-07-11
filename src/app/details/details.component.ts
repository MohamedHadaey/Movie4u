import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { TrendingService } from '../trending.service';
import { finalize, forkJoin } from 'rxjs';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-details',
  templateUrl: './details.component.html',
  styleUrls: ['./details.component.scss'],
})
export class DetailsComponent implements OnInit {
  currentId: number = 0;
  currentValue: any = '';
  movieDetails: any = [];
  tvDetails: any = [];
  peopleDetails: any = [];
  productionCompanies: any[] = [];
  moviesTrailers: any[] = [];
  TvTrailers: any[] = [];
  trailerKey: any = '';
  currentKey: any = '';
  finalkey: string = '';
  fixedLink: any = 'https://www.youtube.com/embed/';
  isLoading: boolean = false;
  isFavoriteLoading: boolean = false;
  isWatchlistLoading: boolean = false;
  isFavorite: boolean = false;
  isWatchlist: boolean = false;

  constructor(
    private _ActivatedRoute: ActivatedRoute,
    private _TrendingService: TrendingService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.isLoading = true;
    this.currentId = this._ActivatedRoute.snapshot.params?.['id'];
    this.currentValue = this._ActivatedRoute.snapshot.params?.['mm'];

    if (this.currentValue == 'movie') {
      forkJoin({
        details: this._TrendingService.getMovieDetails(this.currentId),
        trailer: this._TrendingService.getMovieTrailer(this.currentId),
        favorites: this._TrendingService.getFavoriteMovies(),
        watchlist: this._TrendingService.getWatchlistMovies(),
      })
        .pipe(finalize(() => this.isLoading = false))
        .subscribe((response) => {
          this.movieDetails = response.details;
          this.productionCompanies = this.movieDetails.production_companies.filter((element: any) => element.logo_path != null);
          this.moviesTrailers = response.trailer.results.filter((trail: any) => trail.type == 'Trailer' && trail.site == 'YouTube');
          this.finalkey = this.moviesTrailers[0]?.key || '';
          this.isFavorite = response.favorites.results?.some((movie: any) => movie.id == this.currentId) || false;
          this.isWatchlist = response.watchlist.results?.some((movie: any) => movie.id == this.currentId) || false;
        });
    } else if (this.currentValue == 'tv') {
      forkJoin({
        details: this._TrendingService.getTvDetails(this.currentId),
        trailer: this._TrendingService.getTvTrailer(this.currentId),
        favorites: this._TrendingService.getFavoriteTv(),
        watchlist: this._TrendingService.getWatchlistTv(),
      })
        .pipe(finalize(() => this.isLoading = false))
        .subscribe((response) => {
          this.tvDetails = response.details;
          this.productionCompanies = this.tvDetails.production_companies.filter((element: any) => element.logo_path != null);
          this.TvTrailers = response.trailer.results.filter((trail: any) => trail.type == 'Trailer' && trail.site == 'YouTube');
          this.finalkey = this.TvTrailers[0]?.key || '';
          this.isFavorite = response.favorites.results?.some((tv: any) => tv.id == this.currentId) || false;
          this.isWatchlist = response.watchlist.results?.some((tv: any) => tv.id == this.currentId) || false;
        });
    } else {
      this._TrendingService
        .getPeopleDetails(this.currentId)
        .pipe(finalize(() => this.isLoading = false))
        .subscribe((response) => {
          this.peopleDetails = response;
        });
    }
  }

  toggleFavourite(mediaType: 'movie' | 'tv'): void {
    const nextState = !this.isFavorite;

    this.isFavoriteLoading = true;
    this._TrendingService
      .markAsFavorite(mediaType, this.currentId, nextState)
      .pipe(finalize(() => this.isFavoriteLoading = false))
      .subscribe({
        next: () => {
          this.isFavorite = nextState;
          this.toastr.success(nextState ? 'Added to favourites' : 'Removed from favourites');
        },
        error: (error) => {
          this.toastr.error(error.error?.status_message || error.message || 'Could not update favourites');
        },
      });
  }

  toggleWatchlist(mediaType: 'movie' | 'tv'): void {
    const nextState = !this.isWatchlist;

    this.isWatchlistLoading = true;
    this._TrendingService
      .markAsWatchlist(mediaType, this.currentId, nextState)
      .pipe(finalize(() => this.isWatchlistLoading = false))
      .subscribe({
        next: () => {
          this.isWatchlist = nextState;
          this.toastr.success(nextState ? 'Added to watchlist' : 'Removed from watchlist');
        },
        error: (error) => {
          this.toastr.error(error.error?.status_message || error.message || 'Could not update watchlist');
        },
      });
  }
}