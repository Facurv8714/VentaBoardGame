import { AppError } from '../middleware/errorHandler.js';

function getSingleQueryValue(value: unknown, name: string): string | undefined {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }

  if (Array.isArray(value)) {
    throw new AppError(400, `${name} must be a single value`);
  }

  if (typeof value !== 'string') {
    throw new AppError(400, `${name} must be a string`);
  }

  const trimmed = value.trim();
  return trimmed === '' ? undefined : trimmed;
}

export function parseIdParam(value: unknown, name = 'id'): number {
  const parsed = getSingleQueryValue(value, name);

  if (!parsed) {
    throw new AppError(400, `${name} is required`);
  }

  const id = Number(parsed);

  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(400, `${name} must be a positive integer`);
  }

  return id;
}

export function parseOptionalIntegerQuery(value: unknown, name: string): number | undefined {
  const parsed = getSingleQueryValue(value, name);

  if (parsed === undefined) {
    return undefined;
  }

  const result = Number(parsed);

  if (!Number.isInteger(result) || result <= 0) {
    throw new AppError(400, `${name} must be a positive integer`);
  }

  return result;
}

export function parseOptionalBooleanQuery(value: unknown, name: string): boolean | undefined {
  const parsed = getSingleQueryValue(value, name);

  if (parsed === undefined) {
    return undefined;
  }

  if (parsed === 'true') {
    return true;
  }

  if (parsed === 'false') {
    return false;
  }

  throw new AppError(400, `${name} must be "true" or "false"`);
}

export function parseOptionalDateQuery(value: unknown, name: string): string | undefined {
  const parsed = getSingleQueryValue(value, name);

  if (parsed === undefined) {
    return undefined;
  }

  const date = new Date(parsed);

  if (Number.isNaN(date.getTime())) {
    throw new AppError(400, `${name} must be a valid date`);
  }

  return parsed;
}

export function parseOptionalStringQuery(value: unknown, name: string): string | undefined {
  return getSingleQueryValue(value, name);
}
