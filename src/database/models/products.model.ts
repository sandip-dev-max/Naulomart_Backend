import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
  BelongsTo,
  HasMany,
} from "sequelize-typescript";
import Category from "./category.model";
import User from "./user.model";
import Cart from "./cart.model";
import OrderDetail from "./orderDetail.model";
import Brand from "./brand.model";

@Table({
  tableName: "products",
  timestamps: true,
})
class Product extends Model {
  @Column({
    primaryKey: true,
    autoIncrement: true,
    type: DataType.INTEGER,
  })
  declare id: number;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  declare productName: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  declare productDescription: string;

  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: false,
  })
  declare productPrice: number;

  @Column({
    type: DataType.INTEGER,
    defaultValue: 0,
  })
  declare stockQty: number;

  @Column({
    type: DataType.JSON,
    allowNull: true,
  })
  declare productImages: string[];

  @ForeignKey(() => Brand)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  declare brandId: number;

  @BelongsTo(() => Brand)
  declare brand: Brand;

  @ForeignKey(() => Category)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  declare categoryId: number;

  @BelongsTo(() => Category)
  declare category: Category;

  @ForeignKey(() => User)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  declare createdBy: string;

  @BelongsTo(() => User, { foreignKey: "createdBy" })
  declare creator: User;

  @HasMany(() => Cart)
  declare carts: Cart[];

  @HasMany(() => OrderDetail)
  declare orderDetails: OrderDetail[];

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: true,
  })
  declare isActive: boolean;
}

export default Product;
