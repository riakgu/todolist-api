export class Pagination {
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;

  constructor(page: number, size: number, totalElements: number) {
    this.page = page;
    this.size = size;
    this.totalElements = totalElements;
    this.totalPages = Math.ceil(totalElements / size);
    this.last = page >= this.totalPages;
  }
}
