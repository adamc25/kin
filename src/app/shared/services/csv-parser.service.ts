import { Observable } from 'rxjs';
import { ParsedCsv } from '../interfaces/';

export abstract class CsvParserService<T> {

  abstract parse(fileList: FileList | null | undefined): Observable<ParsedCsv<T>>;

  abstract mergeHeaders(...args: string[][]): string[];

}