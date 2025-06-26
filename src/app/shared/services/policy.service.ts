import { from, Observable, of, throwError } from 'rxjs';
import { catchError, map, switchMap, take } from 'rxjs/operators';
import { Injectable } from '@angular/core';

@Injectable()
export class PolicyService<T> {

  public postMany(data: T[]): Observable<any> {
    return from(
      fetch('https://jsonplaceholder.typicode.com/posts', {
        method: 'POST',
        body: JSON.stringify(data),
        headers: {
          'Content-type': 'application/json; charset=UTF-8',
        }
      })
    ).pipe(
      switchMap((response: Response) => {
        if (!response.ok) {
          return throwError(() => new Error(`HTTP error! Status: ${response.status}`));
        }
        return response.json();
      }),
      // the response object is not valid json so we can't give it any sort of typing
      map((response: any) => response.id),
      catchError((message) => {
        return of(`${message}`);
      }),
      take(1)
    );
  }

}