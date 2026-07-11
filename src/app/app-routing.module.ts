import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AboutComponent } from './about/about.component';
import { AuthGuard } from './auth.guard';
import { DetailsComponent } from './details/details.component';
import { FavouriteComponent } from './favourite/favourite.component';
import { HomeComponent } from './home/home.component';
import { LoginComponent } from './login/login.component';
import { MoviesComponent } from './movies/movies.component';
import { NotfoundComponent } from './notfound/notfound.component';
import { PeopleComponent } from './people/people.component';
import { RegisterComponent } from './register/register.component';
import { SearchComponent } from './search/search.component';
import { TvshowsComponent } from './tvshows/tvshows.component';
import { WatchlistComponent } from './watchlist/watchlist.component';

const routes: Routes = [
  {path:"",redirectTo:"home",pathMatch:"full"},
  {path:"home", canActivate:[AuthGuard], component:HomeComponent},
  {path:"about", canActivate:[AuthGuard], component:AboutComponent},
  {path:"details/:id/:mm", canActivate:[AuthGuard], component:DetailsComponent},
  {path:"movies", canActivate:[AuthGuard], component:MoviesComponent},
  {path:"tvshows", canActivate:[AuthGuard], component:TvshowsComponent},
  {path:"people", canActivate:[AuthGuard], component:PeopleComponent},
  {path:"search", canActivate:[AuthGuard], component:SearchComponent},
  {path:"favourite", canActivate:[AuthGuard], component:FavouriteComponent},
  {path:"watchlist", canActivate:[AuthGuard], component:WatchlistComponent},
  {path:"login",component:LoginComponent},
  {path:"register",component:RegisterComponent},
  {path:"**",component:NotfoundComponent},
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { useHash: true, scrollPositionRestoration: 'top' })],
  exports: [RouterModule]
})
export class AppRoutingModule { }
