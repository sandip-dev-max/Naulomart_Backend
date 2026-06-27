import { categoryData } from "../data/seed";
import Category from "../database/models/category.model";

class CategorySeed {
  public async seedCategory(): Promise<void> {
    const count = await Category.count();

    if (count === 0) {
      await Category.bulkCreate(categoryData);
      console.log("✅ Category created successfully");
    } else {
      console.log("ℹ️  Category already exists, skipping seeding");
    }
  }
}

export default new CategorySeed();
