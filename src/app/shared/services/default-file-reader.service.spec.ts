import { DefaultFileReaderService } from './default-file-reader.service';
import { FileReaderResult } from '../interfaces/';

const mockFile = new File([''], 'dummy.txt', { type: 'text/plain' });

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

// For the 2 tests, all the underlying service does is wrap these methods in their onload/onerror event bindings so
// that should be perfectly fine for our use case here to confirm that they emit the expected values.
describe('DefaultFileReaderService', () => {

  let service: TestFileReaderService;

  beforeEach(() => {
    service = new TestFileReaderService('line1\nline2');
  });

  it('emits parsed lines on successful file read', (done) => {
    service.observer.subscribe((result: FileReaderResult<string[]>) => {
      const isExpected = result.errorMessage == '' && result.content[0] === 'line1' && result.content[1] === 'line2';
      expect(isExpected).toEqual(true);
      done();
    });
    service.readAsText(mockFile);
    service.onLoad();
  });

  it('emits error message on failed file read', (done) => {
    service.observer.subscribe((result: FileReaderResult<string[]>) => {
      const isExpected = result.errorMessage === 'abc123' && result.content.length === 0;
      expect(isExpected).toEqual(true);
      done();
    });
    service.readAsText(mockFile);
    service.onError('abc123');
  });

});
