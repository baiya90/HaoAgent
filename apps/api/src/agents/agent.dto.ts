import { BadRequestException } from '@nestjs/common';

export interface CreateAgentDto {
  id?: string;
  name: string;
  description?: string;
  model?: string;
  tools?: string[];
  instructions?: string;
}

export interface UpdateAgentDto {
  id?: string;
  name?: string;
  description?: string;
  model?: string;
  tools?: string[];
  instructions?: string;
}

function assertPlainObject(body: unknown): Record<string, unknown> {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new BadRequestException('Request body must be a JSON object');
  }
  return body as Record<string, unknown>;
}

function parseOptionalString(
  value: unknown,
  field: string,
): string | undefined {
  if (value === undefined) {
    return undefined;
  }
  if (typeof value !== 'string') {
    throw new BadRequestException(`${field} must be a string`);
  }
  return value;
}

function parseName(value: unknown): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new BadRequestException('name must be a non-empty string');
  }
  return value.trim();
}

function parseOptionalId(value: unknown): string | undefined {
  if (value === undefined) {
    return undefined;
  }
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new BadRequestException('id must be a non-empty string');
  }
  return value.trim();
}

function parseTools(value: unknown): string[] | undefined {
  if (value === undefined) {
    return undefined;
  }
  if (
    !Array.isArray(value) ||
    value.some((item) => typeof item !== 'string' || item.trim().length === 0)
  ) {
    throw new BadRequestException('tools must be an array of non-empty strings');
  }
  return [...new Set(value.map((item: string) => item.trim()))];
}

export function parseCreateAgentDto(body: unknown): CreateAgentDto {
  const input = assertPlainObject(body);
  return {
    id: parseOptionalId(input.id),
    name: parseName(input.name),
    description: parseOptionalString(input.description, 'description'),
    model: parseOptionalString(input.model, 'model'),
    tools: parseTools(input.tools),
    instructions: parseOptionalString(input.instructions, 'instructions'),
  };
}

export function parseUpdateAgentDto(body: unknown): UpdateAgentDto {
  const input = assertPlainObject(body);
  const dto: UpdateAgentDto = {};

  if ('id' in input) {
    dto.id = parseOptionalId(input.id);
  }
  if ('name' in input) {
    dto.name = parseName(input.name);
  }
  if ('description' in input) {
    dto.description = parseOptionalString(input.description, 'description');
  }
  if ('model' in input) {
    dto.model = parseOptionalString(input.model, 'model');
  }
  if ('tools' in input) {
    dto.tools = parseTools(input.tools);
  }
  if ('instructions' in input) {
    dto.instructions = parseOptionalString(input.instructions, 'instructions');
  }

  return dto;
}
