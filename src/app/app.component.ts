import { Component, ElementRef, inject, viewChild } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { HeaderComponent } from './components/header/header.component';
import { FooterComponent } from './components/footer/footer.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, HeaderComponent, FooterComponent],
  templateUrl: './app.component.html',
})
export class AppComponent {
  private router = inject(Router);
  private lastPath = '';
  private mainContent = viewChild.required<ElementRef<HTMLElement>>('mainContent');

  constructor() {
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((event) => {
        const path = event.urlAfterRedirects.split('?')[0];
        if (this.lastPath && path !== this.lastPath) {
          setTimeout(() => document.querySelector<HTMLElement>('main h1')?.focus());
        }
        this.lastPath = path;
      });
  }

  skipToMain(event: Event): void {
    event.preventDefault();
    this.mainContent().nativeElement.focus();
  }
}
