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
  Query,
} from '@nestjs/common';
import { ComboService } from './combo.service';
import { CreateComboDto } from './dto/create-combo.dto';
import { UpdateComboDto } from './dto/update-combo.dto';
import { AddProdutoComboDto } from './dto/add-produto-combo.dto';
import { OptionalIntPipe } from '../common/pipes/optional-int.pipe';

@Controller('combo')
export class ComboController {
  constructor(private readonly comboService: ComboService) {}

  // --- CRUD do Combo ---

  @Post()
  create(@Body() createComboDto: CreateComboDto) {
    return this.comboService.create(createComboDto);
  }

  @Get()
  findAll(
    @Query('status', OptionalIntPipe) status?: number,
  ) {
    return this.comboService.findAll(status);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.comboService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateComboDto: UpdateComboDto,
  ) {
    return this.comboService.update(id, updateComboDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.comboService.remove(id);
  }

  // --- Gerenciamento de Produtos no Combo ---

  @Post(':id/produto')
  addProduto(
    @Param('id', ParseIntPipe) comboId: number,
    @Body() addProdutoDto: AddProdutoComboDto,
  ) {
    return this.comboService.addProduto(comboId, addProdutoDto);
  }

  @Delete(':id/produto/:produtoId')
  @HttpCode(HttpStatus.NO_CONTENT)
  removeProduto(
    @Param('id', ParseIntPipe) comboId: number,
    @Param('produtoId', ParseIntPipe) produtoId: number,
  ) {
    return this.comboService.removeProduto(comboId, produtoId);
  }
}