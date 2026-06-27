import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
  BelongsTo,
  HasMany,
} from "sequelize-typescript";
import User from "./user.model";
import Payment from "./payment.model";
import OrderDetail from "./orderDetail.model";

@Table({
  tableName: "orders",
  modelName: "Order",
  timestamps: true,
})
class Order extends Model {
  @Column({
    primaryKey: true,
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
  })
  declare id: string;

  @ForeignKey(() => User)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  declare userId: string;

  @BelongsTo(() => User)
  declare user: User;

  @ForeignKey(() => Payment)
  @Column({
    type: DataType.UUID,
    allowNull: true,
  })
  declare paymentId?: string;

  @BelongsTo(() => Payment)
  declare payment?: Payment;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    validate: {
      is: {
        args: /^\d{10}$/,
        msg: "Phone number must be 10 digits",
      },
    },
  })
  declare phoneNumber: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  declare shippingAddress: string;

  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: false,
  })
  declare totalAmount: number;

  @Column({
    type: DataType.ENUM(
      "pending",
      "cancelled",
      "delivered",
      "ontheway",
      "preparation",
    ),
    defaultValue: "pending",
  })
  declare orderStatus: string;

  @HasMany(() => OrderDetail)
  declare orderDetails: OrderDetail[];
}

export default Order;
