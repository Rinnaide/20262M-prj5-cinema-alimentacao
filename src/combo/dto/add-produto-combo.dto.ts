import { IsInt, IsPositive } from 'class-validator';

export class AddProdutoComboDto {
  @IsInt()
  @IsPositive()
  produtoId: number;

  @IsInt()
  @IsPositive()
  quantidade: number;
}