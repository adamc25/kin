import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FileReaderResult, ParsedCsv } from '../../interfaces/';
import { CsvParserService, FileReaderService, InsurancePolicyValidatorService, PolicyService } from '../../services/';

function defaultFormatter(response: any): string {
  return `Server responded with : ${response}`;
}

@Component({
  selector: 'app-insurance-policy',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './insurance-policy.component.html',
  styleUrl: './insurance-policy.component.scss'
})
export class InsurancePolicyComponent<T, U> {

  public headers: string[] = [];

  public isClicked = false;

  private requestInProgress = false;

  private rowData: U[] = [];

  public rows: string[][] = [];

  public serverResponse: any;

  @Input() public responseFormatter: (serverResponse: any) => string = defaultFormatter;

  constructor(
    private csvParser: CsvParserService<T>,
    private validatorService: InsurancePolicyValidatorService<T, U>,
    private policyService: PolicyService<U>,
    private fileReader: FileReaderService<FileReaderResult<string[]>>
  ) {}

  public onFileSelected(event: Event): void {
    this.serverResponse = undefined;
    const input = event.target as HTMLInputElement;
    this.csvParser.parse(input.files).subscribe((parsedCsv: ParsedCsv<T>) => {
      this.rowData = this.validatorService.getValidatedPolicies(parsedCsv.data);
      this.rows = this.validatorService.getValidatedPoliciesAsTuple(this.rowData);
      const additionalFields = this.rowData.length === 0 ? [] : this.validatorService.getAdditionalFields();
      this.headers = this.csvParser.mergeHeaders(parsedCsv.headers, additionalFields);
    });
  }

  public submissionEvent(event: Event): void {
    if (this.requestInProgress) {
      return;
    }
    this.requestInProgress = true;
    this.isClicked = !this.isClicked;
    this.serverResponse = undefined;
    this.policyService.postMany(this.rowData).subscribe((response: any) => {
      this.serverResponse = this.responseFormatter(response);
      this.requestInProgress = false;
    });
    setTimeout(() => {
      this.isClicked = false;
    }, 250)
  }
}
