import type { PaginationQueryDto } from './pagination-query.dto';

export function paginate<T>(
  data: T[],
  total: number,
  query: PaginationQueryDto,
) {
  return {
    data,
    meta: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    },
  };
}