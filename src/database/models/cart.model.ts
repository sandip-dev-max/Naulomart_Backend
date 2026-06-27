import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
  BelongsTo,
} from "sequelize-typescript";
import User from "./user.model";
import Product from "./products.model";
import BestDeal from "./bestDeals.model";

@Table({
  tableName: "carts",
  timestamps: true,
})
class Cart extends Model {
  @Column({
    primaryKey: true,
    autoIncrement: true,
    type: DataType.INTEGER,
  })
  declare id: number;

  @ForeignKey(() => User)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  declare userId: string;

  @BelongsTo(() => User)
  declare user: User;

  @ForeignKey(() => Product)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  declare productId: number;

  @BelongsTo(() => Product)
  declare product: Product;

  @ForeignKey(() => BestDeal)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  declare bestDealId?: number;

  @BelongsTo(() => BestDeal)
  declare bestDeal?: BestDeal;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: 1,
  })
  declare quantity: number;
}

export default Cart;
