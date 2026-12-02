import { Controller, Get } from '@nestjs/common';

@Controller('alimentacao/categoria')
export class CategoriaController {
  @Get()
  findAll() {
    return [];
  }
}