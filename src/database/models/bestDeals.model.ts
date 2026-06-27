import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
  BelongsTo,
  Default,
} from "sequelize-typescript";
import Product from "./products.model";
import Category from "./category.model";
import User from "./user.model";

@Table({ tableName: "bestDeals", timestamps: true })
class BestDeals extends Model {
  @Column({ primaryKey: true, autoIncrement: true })
  declare id: number;

  @ForeignKey(() => Product)
  @Column({ allowNull: false })
  declare productId: number;

  @ForeignKey(() => Category)
  @Column({ allowNull: false })
  declare categoryId: number;

  @ForeignKey(() => User)
  @Column({ type: DataType.UUID, allowNull: false })
  declare userId: string;

  @Column({ allowNull: false })
  declare discountPercent: number;

  @Default(true)
  @Column(DataType.BOOLEAN)
  declare isActive: boolean;

  @BelongsTo(() => Product)
  declare product: Product;

  @BelongsTo(() => Category)
  declare category: Category;

  @BelongsTo(() => User)
  declare user: User;
}

export default BestDeals;
