import { ProductTeste } from "../../types/product.types.js";

export interface IProductRepository {
  listByCategory(categoryId: string): Promise<ProductTeste>;
}
