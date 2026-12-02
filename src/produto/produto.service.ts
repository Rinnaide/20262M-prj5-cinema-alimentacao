import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProdutoDto } from './dto/create-produto.dto';
import { UpdateProdutoDto } from './dto/update-produto.dto';

@Injectable()
export class ProdutoService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createProdutoDto: CreateProdutoDto) {
    const { produtoTipoId } = createProdutoDto;

    // Valida se o tipo de produto existe e está ativo
    await this.findProdutoTipo(produtoTipoId);

    return this.prisma.produto.create({
      data: createProdutoDto,
    });
  }

  findAll(produtoTipoId?: number, status?: number) {
    const where: any = {};
    if (produtoTipoId) {
      where.produtoTipoId = produtoTipoId;
    }
    if (status) {
      where.status = status;
    }

    return this.prisma.produto.findMany({
      where,
      include: {
        // Inclui os dados do tipo de produto no resultado
        produtoTipo: true,
      },
      orderBy: {
        nome: 'asc',
      },
    });
  }

  async findOne(id: number) {
    const produto = await this.prisma.produto.findFirst({
      where: { id, status: 1 },
      include: {
        produtoTipo: true,
      },
    });

    if (!produto) {
      throw new NotFoundException(`Produto com ID #${id} não encontrado.`);
    }

    return produto;
  }

  async update(id: number, updateProdutoDto: UpdateProdutoDto) {
    await this.findOne(id); // Garante que o produto existe

    if (updateProdutoDto.produtoTipoId) {
      // Se o tipo de produto estiver sendo alterado, valida o novo tipo
      await this.findProdutoTipo(updateProdutoDto.produtoTipoId);
    }

    return this.prisma.produto.update({
      where: { id },
      data: updateProdutoDto,
    });
  }

  async remove(id: number) {
    await this.findOne(id); // Garante que o produto existe
    // Soft delete
    return this.prisma.produto.update({
      where: { id },
      data: { status: 0 },
    });
  }

  /**
   * Método auxiliar para encontrar um tipo de produto ativo pelo ID.
   * Lança NotFoundException se não encontrar.
   */
  private async findProdutoTipo(id: number) {
    const produtoTipo = await this.prisma.produtoTipo.findFirst({
      where: { id, status: 1 },
    });

    if (!produtoTipo) {
      throw new NotFoundException(`Tipo de produto com ID #${id} não encontrado ou inativo.`);
    }
    return produtoTipo;
  }
}