import {
  IsNotEmpty,
  IsString,
  MaxLength,
  IsNumber,
  IsPositive,
  IsOptional,
  IsInt,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateProdutoDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  nome: string;

  @IsString()
  @IsOptional()
  descricao?: string;

  // Garante que o preço seja um número com até 2 casas decimais e positivo.
  // O @Type(() => Number) ajuda a transformar a string recebida em número.
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  @Type(() => Number)
  preco: number;

  // Garante que o ID do tipo de produto seja um inteiro positivo.
  @IsInt()
  @IsPositive()
  produtoTipoId: number;
}