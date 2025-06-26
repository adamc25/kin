import { Injectable } from '@angular/core';
import { Observable, of, ReplaySubject, switchMap, take } from 'rxjs';
import { delay } from 'rxjs/operators';
import { FileReaderResult, InsurancePolicy, ParsedCsv } from '../interfaces/';
import { isNullOrUndefined } from '../standalone/';
import { CsvParserService } from './csv-parser.service';
import { FileReaderService } from './file-reader.service';

// Files coming from Microsoft Office that represent a csv don't have the standard labeling of text/csv. I encountered this exact issue
// at my first role where we had a csv uploader that needed to allow any "csv like" file. I whitelisted types like I'm doing here where
// we added to the list over time as we discovered new valid types.
const VALID_FILE_TYPES = new Set(['text/csv']);

@Injectable()
export class DefaultCsvParserService<T extends InsurancePolicy> implements CsvParserService<T> {

  constructor(private fileReader: FileReaderService<FileReaderResult<string[]>>) {}

  private getHeaders(content: string): string[] {
    const matcher: RegExp = /^(?:id),(?:policyNumber)$/;
    const match: RegExpMatchArray | null = content.match(matcher);
    // We are returning an empty header here because this translates to the first header which is empty in the provided mockups
    if (match != null) {
      return ['', 'Policy #'];
    } else {
      return [];
    }
  }

  private getRowData(content: string): T {
    const matcher: RegExp = /^(?<id>[0-9]{1,}),(?<policyNumber>[0-9]{1,})$/;
    const match: RegExpMatchArray | null = content.match(matcher);
    if (match !== null && !isNullOrUndefined(match.groups)) {
      return {
        id: +match.groups['id'],
        policyNumber: +match.groups['policyNumber']
      } as T;
    }
    return {
      id: 0,
      policyNumber: 0
    } as T;
  }

  private isValidFileList(fileList: FileList | null | undefined): fileList is FileList {
    if (isNullOrUndefined(fileList)) {
      return false;
    }
    if (fileList.length !== 1) {
      return false;
    }
    const file: File = fileList[0];
    // No csvs over 2mb are allowed
    const maxSizeInBytes = 1024 * 1024 * 2;
    return VALID_FILE_TYPES.has(file.type) && file.size <= maxSizeInBytes;
  }

  public mergeHeaders(...args: string[][]): string[] {
    return args.reduce((mergedArgs: string[], arg: string[]) =>{
      if (isNullOrUndefined(arg)) {
        return mergedArgs;
      }
      return [...mergedArgs, ...arg];
    }, [])
  }

  public parse(fileList: FileList | null | undefined): Observable<ParsedCsv<T>> {

    if (!this.isValidFileList(fileList)) {
      const observer = new ReplaySubject<ParsedCsv<T>>(1);
      observer.next({
        headers: [],
        data: [],
        isValid: false
      });
      return observer.pipe(delay(200));
    }

    const file: File = fileList[0];

    const result = this.fileReader.observer.pipe(
      switchMap((result: FileReaderResult<string[]>) => {
          if (result.errorMessage) {
            return of({
              headers: [],
              data: [],
              isValid: false
            });
          }
          const headers: string[] = this.getHeaders(result.content[0]);

          if (headers.length === 0) {
            return of({
              headers: [],
              data: [],
              isValid: false
            });
          }

          const data: T[] = result.content.slice(1, result.content.length)
            .map((row: string) => this.getRowData(row))
            .filter((row: T) => row.policyNumber !== 0);

          if (data.length === 0) {
            return of({
              headers: [],
              data: [],
              isValid: false
            });
          }

          return of({
            headers,
            data,
            isValid: true
          });
      }),
      take(1)
    );

    this.fileReader.readAsText(file);

    return result;
  }

}