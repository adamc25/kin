import { Component } from '@angular/core';
import { InsurancePolicyComponent } from '../insurance-policy/';
import { CsvParserService, DefaultCsvParserService, DefaultFileReaderService, DefaultInsurancePolicyValidator, FileReaderService, InsurancePolicyValidatorService, PolicyService} from '../../services/';

@Component({
  selector: 'app-general-insurance-policy',
  standalone: true,
  imports: [InsurancePolicyComponent],
  providers: [
    { provide: CsvParserService, useClass: DefaultCsvParserService },
    { provide: InsurancePolicyValidatorService, useClass: DefaultInsurancePolicyValidator},
    { provide: FileReaderService, useClass: DefaultFileReaderService },
    PolicyService
  ],
  templateUrl: './general-insurance-policy.component.html',
  styleUrl: './general-insurance-policy.component.scss'
})
export class GeneralInsurancePolicyComponent {

  public responseFormatter = (response: any): string => {
    return `OCR response is ${response}`;
  }
}
