import { Component, OnInit } from '@angular/core';
import { TrendingService } from '../trending.service';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-search',
  templateUrl: './search.component.html',
  styleUrls: ['./search.component.scss']
})
export class SearchComponent implements OnInit {

  constructor(private _TrendingService: TrendingService) { }

  imgPrifix: string = 'https://image.tmdb.org/t/p/w500';
  moviesSearchArray: any = {};
  tvshowsSearchArray: any = {};
  movieSearchingWord: string = '';
  tvSearchingWord: string = '';
  resultMoviesTrending: any = null;
  resultTvshowsTrending: any = null;
  isMovieLoading: boolean = false;
  isTvLoading: boolean = false;

  getMovieSearching(): void {
    if (!this.movieSearchingWord.trim()) {
      this.resultMoviesTrending = null;
      return;
    }

    this.isMovieLoading = true;
    this._TrendingService
      .getTrendingMovieBySearch(this.movieSearchingWord)
      .pipe(finalize(() => this.isMovieLoading = false))
      .subscribe((response) => {
        this.moviesSearchArray = response;
        this.resultMoviesTrending = this.moviesSearchArray.results;
        this.resultMoviesTrending = this.resultMoviesTrending.filter((elem: any) => elem.poster_path != null);
      });
  }

  getTvshowsSearching(): void {
    if (!this.tvSearchingWord.trim()) {
      this.resultTvshowsTrending = null;
      return;
    }

    this.isTvLoading = true;
    this._TrendingService
      .getTrendingTvshowsBySearch(this.tvSearchingWord)
      .pipe(finalize(() => this.isTvLoading = false))
      .subscribe((response) => {
        this.tvshowsSearchArray = response;
        this.resultTvshowsTrending = this.tvshowsSearchArray.results;
        this.resultTvshowsTrending = this.resultTvshowsTrending.filter((elem: any) => elem.poster_path != null);
      });
  }

  ngOnInit(): void {
  }

}