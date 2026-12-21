import { prisma } from "../../lib/prisma.js";
import { ProductTeste } from "../../types/product.types.js";
import { IProductRepository } from "../interfaces/product.repository.interface.js";

export class IPrismaProductRepository implements IProductRepository {
  async listByCategory(categoryId: string): Promise<ProductTeste> {
    const product = await prisma.product.findUnique({
      where: { id: categoryId },
      include: {
        category: true,
        user: {
          select: {
            nome: true,
          },
        },
      },
    });
    return product;
  }
}
