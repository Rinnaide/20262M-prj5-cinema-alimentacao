import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateComboDto } from './dto/create-combo.dto';
import { UpdateComboDto } from './dto/update-combo.dto';
import { AddProdutoComboDto } from './dto/add-produto-combo.dto';

@Injectable()
export class ComboService {
  constructor(private readonly prisma: PrismaService) {}

  create(createComboDto: CreateComboDto) {
    return this.prisma.combo.create({
      data: createComboDto,
    });
  }

  findAll(status?: number) {
    return this.prisma.combo.findMany({
      where: { status },
      include: {
        produtos: {
          include: {
            produto: true,
          },
        },
      },
      orderBy: {
        nome: 'asc',
      },
    });
  }

  async findOne(id: number) {
    const combo = await this.prisma.combo.findFirst({
      where: { id, status: 1 },
      include: {
        produtos: {
          where: { status: 1 },
          include: {
            produto: true,
          },
        },
      },
    });

    if (!combo) {
      throw new NotFoundException(`Combo with ID #${id} not found.`);
    }

    return combo;
  }

  async update(id: number, updateComboDto: UpdateComboDto) {
    await this.findOne(id);
    return this.prisma.combo.update({
      where: { id },
      data: updateComboDto,
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    // Soft delete
    return this.prisma.combo.update({
      where: { id },
      data: { status: 0 },
    });
  }

  // --- Métodos para gerenciar produtos no combo ---

  async addProduto(comboId: number, addProdutoDto: AddProdutoComboDto) {
    const { produtoId, quantidade } = addProdutoDto;

    // Valida se o combo e o produto existem e estão ativos
    await this.findOne(comboId);
    await this.findProduto(produtoId);

    // Usa o `upsert` para criar a associação se não existir, ou atualizar a quantidade se já existir
    return this.prisma.comboProduto.upsert({
      where: {
        comboId_produtoId: { comboId, produtoId },
      },
      update: {
        quantidade: quantidade,
        status: 1, // Garante que a associação esteja ativa
      },
      create: {
        comboId,
        produtoId,
        quantidade,
      },
    });
  }

  async removeProduto(comboId: number, produtoId: number) {
    // Valida se a associação existe antes de tentar remover
    const comboProduto = await this.prisma.comboProduto.findUnique({
      where: {
        comboId_produtoId: { comboId, produtoId },
      },
    });

    if (!comboProduto) {
      throw new NotFoundException(
        `Produto com ID #${produtoId} não está associado ao combo com ID #${comboId}.`,
      );
    }

    // Soft delete da associação
    return this.prisma.comboProduto.update({
      where: {
        comboId_produtoId: { comboId, produtoId },
      },
      data: { status: 0 },
    });
  }

  /**
   * Método auxiliar para encontrar um produto ativo pelo ID.
   */
  private async findProduto(id: number) {
    const produto = await this.prisma.produto.findFirst({
      where: { id, status: 1 },
    });

    if (!produto) {
      throw new NotFoundException(`Produto com ID #${id} não encontrado ou inativo.`);
    }
    return produto;
  }
}