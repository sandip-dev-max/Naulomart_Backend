import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
  BelongsTo,
  Index,
} from "sequelize-typescript";
import Order from "./order.model";
import Product from "./products.model";
import BestDeals from "./bestDeals.model";

@Table({
  tableName: "orderdetails",
  timestamps: true,
})
class OrderDetail extends Model {
  @Column({
    primaryKey: true,
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
  })
  declare id: string;

  @Index("unique_order_product")
  @ForeignKey(() => Order)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  declare orderId: string;

  @Index("unique_order_product")
  @ForeignKey(() => Product)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  declare productId: number;

  @Index("unique_order_product")
  @ForeignKey(() => BestDeals)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  declare bestDealsId: number | null;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    validate: { min: 1 },
  })
  declare quantity: number;

  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: false,
  })
  declare priceAtPurchase: number;

  @BelongsTo(() => Order)
  declare order: Order;

  @BelongsTo(() => Product)
  declare product: Product;

  @BelongsTo(() => BestDeals)
  declare bestDeals: BestDeals;
}

export default OrderDetail;
