import { TestBed } from '@angular/core/testing';
import { DefaultCsvParserService } from './default-csv-parser.service';
import { DefaultFileReaderService } from './default-file-reader.service';
import { FileReaderService } from './file-reader.service';
import { FileReaderResult, InsurancePolicy, ParsedCsv } from '../interfaces';

function fileReaderFactory(mockResult: string) {
  return () => new TestFileReaderService(mockResult);
}

class MockFileList implements FileList {
  private files: File[];

  constructor(files: File[]) {
    this.files = files;
  }

  get length(): number {
    return this.files.length;
  }

  item(index: number): File | null {
    return this.files[index] ?? null;
  }

  [index: number]: File;

  // We need to allow index access, so assign properties dynamically
}

function createMockFileList(files: File[]): FileList {
  const fileList = new MockFileList(files);

  // Assign index properties dynamically for array-like access
  for (let i = 0; i < files.length; i++) {
    fileList[i] = files[i];
  }

  return fileList;
}

class TestFileReaderService extends DefaultFileReaderService {

  constructor(private mockResult: string) {
    super();
  }

  protected override create(): void {
    const self = this;
    // This represents the absolute minimal object we need to have the service code run correctly
    this.reader = {
      readAsText() {
        return self.mockResult
      },
      result: this.mockResult,
    } as unknown as FileReader;
  }
}

describe('DefaultCsvParser', () => {

  let parser: DefaultCsvParserService<InsurancePolicy>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        DefaultCsvParserService,
      ]
    });

  });

  describe('parse', () => {

    it('should emit invalid result when fileList is null', (done) => {

      TestBed.overrideProvider(FileReaderService, {
        useFactory: fileReaderFactory('invalid content but doesnt matter')
      });
      
      parser = TestBed.inject(DefaultCsvParserService);

      parser.parse(null).subscribe(result => {

        expect(result).toEqual({
          headers: [],
          data: [],
          isValid: false
        });

        done();
      });

    });

    it('should emit invalid result when fileList is undefined', (done) => {

      TestBed.overrideProvider(FileReaderService, {
        useFactory: fileReaderFactory('invalid content but doesnt matter')
      });

      parser = TestBed.inject(DefaultCsvParserService);

      parser.parse(undefined).subscribe(result => {

        expect(result).toEqual({
          headers: [],
          data: [],
          isValid: false
        });

        done();
      });

    });

    it('should emit an invalid result for an empty FileList', (done) => {

      TestBed.overrideProvider(FileReaderService, {
        useFactory: fileReaderFactory('invalid content but doesnt matter')
      });

      parser = TestBed.inject(DefaultCsvParserService);

      const fileList: FileList = {
        length: 0,
        item: (_: number) => null
      };

      parser.parse(fileList).subscribe((result) => {

        expect(result).toEqual({
          headers: [],
          data: [],
          isValid: false
        });

        done();
      });
    });

    it('should emit an invalid result for a FileList with more than one file', (done) => {

      TestBed.overrideProvider(FileReaderService, {
        useFactory: fileReaderFactory('invalid content but doesnt matter')
      });

      parser = TestBed.inject(DefaultCsvParserService);

      const file1 = new File([''], 'file1.csv', { type: 'text/csv' });
      const file2 = new File([''], 'file2.csv', { type: 'text/csv' });

      const fileList: FileList = {
        0: file1,
        1: file2,
        length: 2,
        item(index: number) {
          return this[index];
        }
      };

      parser.parse(fileList).subscribe((result) => {

        expect(result).toEqual({
          headers: [],
          data: [],
          isValid: false
        });

        done();
      });

    });

    it('should emit an invalid result when the file type is not text/csv', (done) => {

      TestBed.overrideProvider(FileReaderService, {
        useFactory: fileReaderFactory('invalid content but doesnt matter')
      });

      parser = TestBed.inject(DefaultCsvParserService);

      const file = new File([''], 'not-a-csv.txt', { type: 'text/plain' });

      const fileList: FileList = {
        0: file,
        length: 1,
        item(index: number) {
          return this[index];
        }
      };

      parser.parse(fileList).subscribe((result) => {

        expect(result).toEqual({
          headers: [],
          data: [],
          isValid: false
        });

        done();
      });

    });

    it('should emit an invalid result when the file size exceeds 2MB', (done) => {

      TestBed.overrideProvider(FileReaderService, {
        useFactory: fileReaderFactory('invalid content but doesnt matter')
      });

      parser = TestBed.inject(DefaultCsvParserService);

      // Create a file slightly over 2MB
      const largeContent = 'a'.repeat(2 * 1024 * 1024 + 1); // 2MB + 1 byte
      const largeFile = new File([largeContent], 'too-large.csv', { type: 'text/csv' });

      const fileList: FileList = {
        0: largeFile,
        length: 1,
        item(index: number) {
          return this[index];
        }
      };

      parser.parse(fileList).subscribe((result) => {

        expect(result).toEqual({
          headers: [],
          data: [],
          isValid: false
        });

        done();
      });

    });

    it('should emit an invalid result when the FileReaderService encounters an error', (done) => {

      TestBed.overrideProvider(FileReaderService, {
        useFactory: fileReaderFactory('')
      });

      parser = TestBed.inject(DefaultCsvParserService);
      const fileReaderService = TestBed.inject(FileReaderService);

      const file = new File([''], 'file.csv', { type: 'text/csv' });

      const fileList: FileList = {
        0: file,
        length: 1,
        item(index: number) {
          return this[index];
        }
      };

      parser.parse(fileList).subscribe((result) => {

        expect(result).toEqual({
          headers: [],
          data: [],
          isValid: false,
        })

        done();
      });

      // Simulate error emitted by the file reader
      fileReaderService.onError('Simulated read error');
    });

    it('should emit an invalid result when file content is almost correct but headers are malformed', (done) => {

      TestBed.overrideProvider(FileReaderService, {
        useFactory: () => new DefaultFileReaderService()
      });

      parser = TestBed.inject(DefaultCsvParserService);

      // Slightly incorrect header line — does NOT match regex
      const file = new File(['id,policyNumberX'], 'file.csv', { type: 'text/csv' });

      const fileList: FileList = {
        0: file,
        length: 1,
        item(index: number) {
          return this[index];
        }
      };

      parser.parse(fileList).subscribe((result) => {

        expect(result).toEqual({
          headers: [],
          data: [],
          isValid: false
        });

        done();
      });

    });

    it('should emit an invalid result when all rows are invalid and get filtered out', (done) => {

      TestBed.overrideProvider(FileReaderService, {
        useFactory: () => new DefaultFileReaderService()
      });

      parser = TestBed.inject(DefaultCsvParserService);

      const csvContent = [
        'id,policyNumber',
        'abc,def',         // invalid row 1 (non-numeric)
        'xyz,123'          // invalid row 2 (first value non-numeric)
      ].join('\n');

      const file = new File([csvContent], 'file.csv', { type: 'text/csv' });

      const fileList: FileList = {
        0: file,
        length: 1,
        item(index: number) {
          return this[index];
        }
      };

      parser.parse(fileList).subscribe((result) => {

        expect(result).toEqual({
          headers: [],
          data: [],
          isValid: false
        });

        done();

      });

    });

    it('should emit a valid result when the CSV contains at least one valid row', (done) => {

      const validCsvContent = [
        'id,policyNumber',
        '123,456',
      ].join('\n');

      TestBed.overrideProvider(FileReaderService, {
        useFactory: fileReaderFactory(validCsvContent)
      });

      parser = TestBed.inject(DefaultCsvParserService);
      const fileReaderService = TestBed.inject(FileReaderService);

      const file = new File([validCsvContent], 'valid.csv', { type: 'text/csv' });

      const fileList: FileList = {
        0: file,
        length: 1,
        item(index: number) {
          return this[index];
        }
      };

      parser.parse(fileList).subscribe((result) => {
        expect(result.isValid).toBe(true);
        expect(result.headers).toEqual(['', 'Policy #']);
        expect(result.data.length).toBe(1);
        expect(result.data[0]).toEqual({ id: 123, policyNumber: 456 });
        done();
      });

      // Simulate an loading event for filereader
      fileReaderService.onLoad();

    });

  });

});
