export interface ParsedCsv<T> {
	data: T[];
	headers: string[];
	isValid: boolean;
}
