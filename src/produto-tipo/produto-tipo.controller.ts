import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ProdutoTipoService } from './produto-tipo.service';
import { CreateProdutoTipoDto } from './dto/create-produto-tipo.dto';
import { UpdateProdutoTipoDto } from './dto/update-produto-tipo.dto';

@Controller('produto-tipo')
export class ProdutoTipoController {
  constructor(private readonly produtoTipoService: ProdutoTipoService) {}

  @Post()
  create(@Body() createProdutoTipoDto: CreateProdutoTipoDto) {
    return this.produtoTipoService.create(createProdutoTipoDto);
  }

  @Get()
  findAll() {
    return this.produtoTipoService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.produtoTipoService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateProdutoTipoDto: UpdateProdutoTipoDto,
  ) {
    return this.produtoTipoService.update(id, updateProdutoTipoDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.produtoTipoService.remove(id);
  }
}