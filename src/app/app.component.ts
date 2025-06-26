import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { GeneralInsurancePolicyComponent } from '@shared/components';
import { ParsedCsv } from '@shared/interfaces'

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, GeneralInsurancePolicyComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  title = 'kin-ocr';
}
