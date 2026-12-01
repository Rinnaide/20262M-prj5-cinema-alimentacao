import { IsInt, IsPositive } from 'class-validator';

export class UpdatePedidoDto {
  @IsInt()
  @IsPositive()
  status: number;
}