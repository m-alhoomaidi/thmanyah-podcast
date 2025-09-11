/**
 * Utility functions for handling soft delete operations
 */

/**
 * Builds a where clause that excludes soft deleted records by default
 */
export function buildWhereClause(where: any = {}, includeDeleted = false): any {
  if (includeDeleted) {
    return where;
  }

  return {
    ...where,
    deletedAt: null,
  };
}

/**
 * Adds deletedAt condition to an existing where clause
 */
export function addSoftDeleteCondition(
  where: any = {},
  includeDeleted = false,
): any {
  if (includeDeleted) {
    return where;
  }

  if (where.AND) {
    return {
      ...where,
      AND: [...where.AND, { deletedAt: null }],
    };
  }

  if (where.OR) {
    return {
      AND: [{ deletedAt: null }, { OR: where.OR }],
      ...Object.fromEntries(
        Object.entries(where).filter(([key]) => key !== 'OR'),
      ),
    };
  }

  return {
    ...where,
    deletedAt: null,
  };
}

/**
 * Builds include clause that respects soft delete for related models
 */
export function buildIncludeClause(
  include: any = {},
  includeDeleted = false,
): any {
  if (!include || typeof include !== 'object') {
    return include;
  }

  const processedInclude: any = {};

  for (const [key, value] of Object.entries(include)) {
    if (key === '_count') {
      // _count fields don't support where clauses, so leave them as-is
      processedInclude[key] = value;
    } else if (typeof value === 'boolean') {
      // Simple include: { posts: true }
      processedInclude[key] = includeDeleted
        ? true
        : {
            where: { deletedAt: null },
          };
    } else if (typeof value === 'object' && value !== null) {
      // Complex include: { posts: { where: {...}, include: {...} } }
      processedInclude[key] = {
        ...value,
        where: buildWhereClause((value as any).where, includeDeleted),
        ...((value as any).include && {
          include: buildIncludeClause((value as any).include, includeDeleted),
        }),
      };
    } else {
      processedInclude[key] = value;
    }
  }

  return processedInclude;
}
