import { ArgumentMetadata, BadRequestException, PipeTransform } from '@nestjs/common';

export class OptionalIntPipe implements PipeTransform {
  transform(value: any, metadata: ArgumentMetadata) {
    if (value === undefined || value === null || value === '') {
      return undefined;
    }
    const parsedValue = parseInt(value, 10);
    if (isNaN(parsedValue)) {
      return undefined;
    }
    return parsedValue;
  }
}