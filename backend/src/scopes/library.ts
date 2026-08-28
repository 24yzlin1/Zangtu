import { Router } from "express";
import { buildResponseJson } from "./utility.js";
import { guideItems, guideTabs, libraryCategories } from "@/lib/library.js";

export const libraryRouter = Router();

libraryRouter.get("/", (req, res) =>
  res.json(
    buildResponseJson(
      libraryCategories.filter(
        ({ category }) => category === req.query.category,
      ),
    ),
  ),
);

export const guideRouter = Router();

guideRouter.get("/tabs", (req, res) => res.json(buildResponseJson(guideTabs)));

guideRouter.get("/", (req, res) =>
  res.json(
    buildResponseJson(
      guideItems.filter(
        ({ tab }) =>
          !req.query.tab || req.query.tab === "all" || req.query.tab === tab,
      ),
    ),
  ),
);
