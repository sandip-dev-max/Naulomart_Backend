import { Table, Column, Model, DataType, HasMany } from "sequelize-typescript";
import Product from "./products.model";
import BestDeals from "./bestDeals.model";

@Table({
  tableName: "categories",
  timestamps: true,
})
class Category extends Model {
  @Column({
    primaryKey: true,
    autoIncrement: true,
    type: DataType.INTEGER,
  })
  declare id: number;

  @Column({
    allowNull: false,
    unique: true,
    type: DataType.STRING,
  })
  declare categoryName: string;

  @HasMany(() => Product)
  declare products: Product[];

  @HasMany(() => BestDeals)
  declare bestDeals: BestDeals[];
}

export default Category;
