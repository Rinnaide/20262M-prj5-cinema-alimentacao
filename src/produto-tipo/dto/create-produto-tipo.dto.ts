import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreateProdutoTipoDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nome: string;
}