import { ReplaySubject } from 'rxjs';
import { FileReaderResult } from '../interfaces/';
import { FileReaderService } from './file-reader.service';

export class DefaultFileReaderService implements FileReaderService<FileReaderResult<string[]>> {

  protected reader!: FileReader;

  public observer: ReplaySubject<FileReaderResult<string[]>> = new ReplaySubject(1);

  protected create(): void {
    this.reader = new FileReader();
  }

  public readAsText(file: File): void {
    this.create()
    this.reader.onload = () => {
      this.onLoad();
    }
    this.reader.onerror = (error: any) => {
      this.onError(error)
    }
    this.reader.readAsText(file);
  }

  public onError(error: string): void {
    const result: FileReaderResult<string[]> = {
      content: [],
      errorMessage: error
    };
    this.observer.next(result);
  }

  public onLoad(): void {
      // despite the fact we are calling reader.readAsText file which always has a type of text for result, TypeScript believes it could
      // still be an ArrayBuffer as well so we need to coerce the value into the correct type.
      const text = this.reader.result as string;
      // Support both Windows and Unix style line endings. If we're expecting to support older versions of MacOS which have just \r line endings,
      // this logic should be exported to a function instead.
      const content: string[] = text.split(/\r?\n/);
      const result: FileReaderResult<string[]> = {
        content,
        errorMessage: ''
      };
      this.observer.next(result);
  }

}