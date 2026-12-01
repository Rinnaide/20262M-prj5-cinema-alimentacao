import {
  IsArray,
  ValidateNested,
  IsOptional,
  IsInt,
  IsPositive,
  ArrayMinSize,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ItemPedidoDto } from './item-pedido.dto';

export class CreatePedidoDto {
  @IsOptional()
  @IsInt()
  @IsPositive()
  sessaoId?: number;

  @IsOptional()
  @IsInt()
  @IsPositive()
  reservaId?: number;

  @IsOptional()
  @IsInt()
  @IsPositive()
  precoId?: number;

  @IsArray()
  @ArrayMinSize(1) // O pedido deve ter pelo menos um item
  @ValidateNested({ each: true }) // Valida cada item do array
  @Type(() => ItemPedidoDto)
  itens: ItemPedidoDto[];
}