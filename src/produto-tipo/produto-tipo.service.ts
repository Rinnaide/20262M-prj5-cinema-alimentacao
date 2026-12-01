import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProdutoTipoDto } from './dto/create-produto-tipo.dto';
import { UpdateProdutoTipoDto } from './dto/update-produto-tipo.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class ProdutoTipoService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createProdutoTipoDto: CreateProdutoTipoDto) {
    try {
      return await this.prisma.produtoTipo.create({
        data: {
          nome: createProdutoTipoDto.nome,
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002' // Código para violação de constraint única
      ) {
        throw new ConflictException(
          `Já existe um tipo de produto com o nome '${createProdutoTipoDto.nome}'.`,
        );
      }
      throw error;
    }
  }

  findAll() {
    return this.prisma.produtoTipo.findMany({
      where: { status: 1 },
      orderBy: { nome: 'asc' },
    });
  }

  async findOne(id: number) {
    const produtoTipo = await this.prisma.produtoTipo.findFirst({
      where: { id, status: 1 },
    });

    if (!produtoTipo) {
      throw new NotFoundException(`Tipo de produto com ID #${id} não encontrado.`);
    }

    return produtoTipo;
  }

  async update(id: number, updateProdutoTipoDto: UpdateProdutoTipoDto) {
    await this.findOne(id); // Garante que o registro existe antes de tentar atualizar
    try {
      return await this.prisma.produtoTipo.update({
        where: { id },
        data: updateProdutoTipoDto,
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          `Já existe um tipo de produto com o nome '${updateProdutoTipoDto.nome}'.`,
        );
      }
      throw error;
    }
  }

  async remove(id: number) {
    await this.findOne(id); // Garante que o registro existe
    // Soft delete: atualiza o status para 0 (inativo)
    return this.prisma.produtoTipo.update({
      where: { id },
      data: { status: 0 },
    });
  }
}