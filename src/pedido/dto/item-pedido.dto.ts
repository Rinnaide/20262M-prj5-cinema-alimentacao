import {
  IsInt,
  IsPositive,
  IsOptional,
  Validate,
  ValidationArguments,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

// Validador customizado para garantir que ou 'produtoId' ou 'comboId' esteja presente, mas não ambos.
@ValidatorConstraint({ name: 'isOnlyOnePresent', async: false })
export class IsOnlyOnePresentConstraint implements ValidatorConstraintInterface {
  validate(value: any, args: ValidationArguments) {
    const [relatedPropertyName] = args.constraints;
    const relatedValue = (args.object as any)[relatedPropertyName];
    // Retorna true se (e somente se) um dos dois campos estiver definido.
    return (value != null && relatedValue == null) || (value == null && relatedValue != null);
  }

  defaultMessage(args: ValidationArguments) {
    const [relatedPropertyName] = args.constraints;
    return `Deve ser fornecido ou '${args.property}' ou '${relatedPropertyName}', mas não ambos.`;
  }
}

export class ItemPedidoDto {
  @IsOptional()
  @IsInt()
  @IsPositive()
  @Validate(IsOnlyOnePresentConstraint, ['comboId'])
  produtoId?: number;

  @IsOptional()
  @IsInt()
  @IsPositive()
  comboId?: number;

  @IsInt()
  @IsPositive()
  quantidade: number;
}