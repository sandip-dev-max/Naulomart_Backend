import { Table, Column, Model, DataType, HasMany } from "sequelize-typescript";
import Product from "./products.model";

@Table({
  tableName: "brands",
  timestamps: true,
})
class Brand extends Model {
  @Column({
    primaryKey: true,
    autoIncrement: true,
    type: DataType.INTEGER,
  })
  declare id: number;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    unique: true,
  })
  declare brandName: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  declare brandImage?: string;

  @HasMany(() => Product)
  declare products: Product[];
}

export default Brand;
