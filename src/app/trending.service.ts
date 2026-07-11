import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable, shareReplay, switchMap } from 'rxjs';
import { environment } from '../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class TrendingService {
  private readonly tmdbApiUrl = environment.tmdbApiBaseUrl;
  private readonly tmdbOptions = {
    headers: new HttpHeaders({
      accept: 'application/json',
      Authorization: `Bearer ${environment.tmdbAccessToken}`,
    }),
  };
  private accountId$?: Observable<number>;

  constructor(private _HttpClient: HttpClient) {}

  getTrending(mediaType: any, pageNum: any): Observable<any> {
    const params = new HttpParams()
      .set('language', 'en-US')
      .set('page', pageNum);

    return this._HttpClient.get(
      `${this.tmdbApiUrl}/${mediaType}/popular`,
      { ...this.tmdbOptions, params }
    );
  }

  getMovieDetails(currentId: number): Observable<any> {
    const params = new HttpParams().set('language', 'en-US');

    return this._HttpClient.get(
      `${this.tmdbApiUrl}/movie/${currentId}`,
      { ...this.tmdbOptions, params }
    );
  }

  getTvDetails(currentId: number): Observable<any> {
    const params = new HttpParams().set('language', 'en-US');

    return this._HttpClient.get(
      `${this.tmdbApiUrl}/tv/${currentId}`,
      { ...this.tmdbOptions, params }
    );
  }

  getPeopleDetails(currentId: number): Observable<any> {
    const params = new HttpParams().set('language', 'en-US');

    return this._HttpClient.get(
      `${this.tmdbApiUrl}/person/${currentId}`,
      { ...this.tmdbOptions, params }
    );
  }

  getTrendingMovieBySearch(searchingWord: string): Observable<any> {
    const params = new HttpParams()
      .set('query', searchingWord)
      .set('language', 'en-US');

    return this._HttpClient.get(
      `${this.tmdbApiUrl}/search/movie`,
      { ...this.tmdbOptions, params }
    );
  }

  getTrendingTvshowsBySearch(searchingWord: string): Observable<any> {
    const params = new HttpParams()
      .set('query', searchingWord)
      .set('language', 'en-US');

    return this._HttpClient.get(
      `${this.tmdbApiUrl}/search/tv`,
      { ...this.tmdbOptions, params }
    );
  }

  getMovieTrailer(currentId: any): Observable<any> {
    const params = new HttpParams().set('language', 'en-US');

    return this._HttpClient.get(
      `${this.tmdbApiUrl}/movie/${currentId}/videos`,
      { ...this.tmdbOptions, params }
    );
  }

  getTvTrailer(currentId: any): Observable<any> {
    const params = new HttpParams().set('language', 'en-US');

    return this._HttpClient.get(
      `${this.tmdbApiUrl}/tv/${currentId}/videos`,
      { ...this.tmdbOptions, params }
    );
  }

  getAccountId(): Observable<number> {
    if (!this.accountId$) {
      this.accountId$ = this._HttpClient
        .get<any>(`${this.tmdbApiUrl}/account`, this.tmdbOptions)
        .pipe(
          map((account) => account.id),
          shareReplay(1)
        );
    }

    return this.accountId$;
  }

  getFavoriteMovies(pageNum: any = 1): Observable<any> {
    const params = new HttpParams()
      .set('language', 'en-US')
      .set('page', pageNum);

    return this.getAccountId().pipe(
      switchMap((accountId) =>
        this._HttpClient.get(
          `${this.tmdbApiUrl}/account/${accountId}/favorite/movies`,
          { ...this.tmdbOptions, params }
        )
      )
    );
  }

  getFavoriteTv(pageNum: any = 1): Observable<any> {
    const params = new HttpParams()
      .set('language', 'en-US')
      .set('page', pageNum);

    return this.getAccountId().pipe(
      switchMap((accountId) =>
        this._HttpClient.get(
          `${this.tmdbApiUrl}/account/${accountId}/favorite/tv`,
          { ...this.tmdbOptions, params }
        )
      )
    );
  }

  markAsFavorite(mediaType: 'movie' | 'tv', mediaId: number, favorite: boolean = true): Observable<any> {
    return this.getAccountId().pipe(
      switchMap((accountId) =>
        this._HttpClient.post(
          `${this.tmdbApiUrl}/account/${accountId}/favorite`,
          {
            media_type: mediaType,
            media_id: mediaId,
            favorite,
          },
          this.tmdbOptions
        )
      )
    );
  }
  getWatchlistMovies(pageNum: any = 1): Observable<any> {
    const params = new HttpParams()
      .set('language', 'en-US')
      .set('page', pageNum);

    return this.getAccountId().pipe(
      switchMap((accountId) =>
        this._HttpClient.get(
          `${this.tmdbApiUrl}/account/${accountId}/watchlist/movies`,
          { ...this.tmdbOptions, params }
        )
      )
    );
  }

  getWatchlistTv(pageNum: any = 1): Observable<any> {
    const params = new HttpParams()
      .set('language', 'en-US')
      .set('page', pageNum);

    return this.getAccountId().pipe(
      switchMap((accountId) =>
        this._HttpClient.get(
          `${this.tmdbApiUrl}/account/${accountId}/watchlist/tv`,
          { ...this.tmdbOptions, params }
        )
      )
    );
  }

  markAsWatchlist(mediaType: 'movie' | 'tv', mediaId: number, watchlist: boolean = true): Observable<any> {
    return this.getAccountId().pipe(
      switchMap((accountId) =>
        this._HttpClient.post(
          `${this.tmdbApiUrl}/account/${accountId}/watchlist`,
          {
            media_type: mediaType,
            media_id: mediaId,
            watchlist,
          },
          this.tmdbOptions
        )
      )
    );
  }
}