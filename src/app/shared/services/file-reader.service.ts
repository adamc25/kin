import { ReplaySubject } from 'rxjs';
import { ParsedCsv } from '../interfaces/';

export abstract class FileReaderService<T> {

  public observer!: ReplaySubject<T>;

  abstract readAsText(file: File): void;

  abstract onError(error: string): void;

  abstract onLoad(): void;

}