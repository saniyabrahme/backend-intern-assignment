import { Router } from "express";
import * as quoteController from "../controllers/quoteController";

const router = Router();

router.get("/", quoteController.getQuotes);

router.get("/:id", quoteController.getQuoteById);

router.post("/", quoteController.createQuote);

router.patch("/:id/status", quoteController.updateStatus);

router.post("/:id/analyze", quoteController.analyzeQuote);

export default router;