import { Request, Response } from "express";
import { Op } from "sequelize";
import Brand from "../../database/models/brand.model";
import {
  sendErrorResponse,
  sendSuccessResponse,
} from "../../utils/responseHelper";
import { deleteFile } from "../../utils/fileHelper";

class BrandController {
  async addBrand(req: Request, res: Response) {
    const { brandName } = req.body;

    const exists = await Brand.findOne({ where: { brandName } });
    if (exists) {
      return sendErrorResponse(res, "Brand already exists", 400);
    }

    const file = req.file as Express.Multer.File | undefined;

    const brand = await Brand.create({
      brandName,
      brandImage: file ? file.filename : null,
    });

    return sendSuccessResponse(res, "Brand created", brand, 201);
  }

  async getAllBrands(req: Request, res: Response) {
    const brands = await Brand.findAll({
      attributes: ["id", "brandName", "brandImage"],
      order: [["brandName", "ASC"]],
    });

    return sendSuccessResponse(res, "Brands fetched", brands, 200);
  }

  async getBrandByName(req: Request, res: Response) {
    const { brandName } = req.params;

    const brand = await Brand.findOne({ where: { brandName } });
    if (!brand) {
      return sendErrorResponse(res, "Brand not found", 404);
    }

    return sendSuccessResponse(res, "Brand fetched", brand, 200);
  }

  async updateBrand(req: Request, res: Response) {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return sendErrorResponse(res, "Invalid brand ID", 400);
    }

    const brand = await Brand.findByPk(id);
    if (!brand) {
      return sendErrorResponse(res, "Brand not found", 404);
    }

    const { brandName } = req.body;

    if (brandName) {
      const exists = await Brand.findOne({
        where: {
          brandName,
          id: { [Op.ne]: id },
        },
      });

      if (exists) {
        return sendErrorResponse(res, "Brand already exists", 400);
      }

      brand.brandName = brandName;
    }

    const file = req.file as Express.Multer.File | undefined;
    if (file) {
      if (brand.brandImage) {
        await deleteFile(brand.brandImage);
      }
      brand.brandImage = file.filename;
    }

    await brand.save();

    return sendSuccessResponse(res, "Brand updated", brand, 200);
  }

  async deleteBrand(req: Request, res: Response) {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return sendErrorResponse(res, "Invalid brand ID", 400);
    }

    const brand = await Brand.findByPk(id);
    if (!brand) {
      return sendErrorResponse(res, "Brand not found", 404);
    }

    if (brand.brandImage) {
      await deleteFile(brand.brandImage);
    }

    await brand.destroy();

    return sendSuccessResponse(res, "Brand deleted", {}, 200);
  }
}

export default new BrandController();
