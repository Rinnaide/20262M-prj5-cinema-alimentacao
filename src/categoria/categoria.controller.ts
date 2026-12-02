import { Controller, Get } from '@nestjs/common';

@Controller('categorias')
export class CategoriaController {
  @Get()
  findAll() {
    return [];
  }
}