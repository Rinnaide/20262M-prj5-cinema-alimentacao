import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePedidoDto } from './dto/create-pedido.dto';
import { UpdatePedidoDto } from './dto/update-pedido.dto';
import { Prisma } from '@prisma/client';
import { Decimal } from 'decimal.js';

// Enum para os status do pedido, para melhor legibilidade
export enum PedidoStatus {
  PENDENTE = 1,
  PAGO = 2,
  EM_PREPARACAO = 3,
  PRONTO_PARA_RETIRADA = 4,
  ENTREGUE = 5,
  CANCELADO = 6,
}

@Injectable()
export class PedidoService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createPedidoDto: CreatePedidoDto) {
    const { itens, sessaoId, reservaId, precoId } = createPedidoDto;

    // TODO: Inserir aqui a lógica de validação de IDs externos (sessaoId, reservaId, precoId)
    // via mensageria ou chamada HTTP, conforme a estratégia a ser definida.

    return this.prisma.$transaction(async (tx) => {
      let valorTotal = new Decimal(0);

      // 1. Valida os itens e calcula o valor total
      for (const item of itens) {
        if (item.produtoId) {
          const produto = await tx.produto.findFirst({
            where: { id: item.produtoId, status: 1 },
          });
          if (!produto) {
            throw new NotFoundException(`Produto com ID #${item.produtoId} não encontrado ou inativo.`);
          }
          valorTotal = valorTotal.plus(produto.preco.times(item.quantidade));
        } else if (item.comboId) {
          const combo = await tx.combo.findFirst({
            where: { id: item.comboId, status: 1 },
          });
          if (!combo) {
            throw new NotFoundException(`Combo com ID #${item.comboId} não encontrado ou inativo.`);
          }
          valorTotal = valorTotal.plus(combo.preco.times(item.quantidade));
        }
      }

      // 2. Cria o pedido
      const pedido = await tx.pedido.create({
        data: {
          sessaoId,
          reservaId,
          precoId,
          valorTotal,
          status: PedidoStatus.PENDENTE,
        },
      });

      // 3. Cria os detalhes do pedido
      const detalhesData = itens.map((item) => ({
        pedidoId: pedido.id,
        produtoId: item.produtoId,
        comboId: item.comboId,
        quantidade: item.quantidade,
      }));

      await tx.detalhePedido.createMany({
        data: detalhesData,
      });

      // 4. Retorna o pedido completo
      // (A query fora da transação garante que todos os dados sejam lidos após o commit)
      return this.prisma.pedido.findUnique({
        where: { id: pedido.id },
        include: {
          detalhesPedido: {
            include: {
              produto: true,
              combo: true,
            },
          },
        },
      });
    });
  }

  findAll() {
    return this.prisma.pedido.findMany({
      include: { detalhesPedido: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: number) {
    const pedido = await this.prisma.pedido.findUnique({
      where: { id },
      include: {
        detalhesPedido: {
          include: {
            produto: true,
            combo: true,
          },
        },
      },
    });

    if (!pedido) {
      throw new NotFoundException(`Pedido com ID #${id} não encontrado.`);
    }

    return pedido;
  }

  async updateStatus(id: number, updatePedidoDto: UpdatePedidoDto) {
    const pedido = await this.findOne(id);
    const novoStatus = updatePedidoDto.status;

    // Regra de negócio simples: não permitir alteração de status de um pedido cancelado ou entregue.
    if (pedido.status === PedidoStatus.CANCELADO || pedido.status === PedidoStatus.ENTREGUE) {
      throw new BadRequestException(
        `Não é possível alterar o status de um pedido que já foi entregue ou cancelado.`,
      );
    }

    return this.prisma.pedido.update({
      where: { id },
      data: { status: novoStatus },
    });
  }
}