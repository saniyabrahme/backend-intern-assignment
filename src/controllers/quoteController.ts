import { Request, Response } from "express";
import prisma from "../prisma/client";
import { analyzeQuoteAI } from "../services/fastApiService";

export const createQuote = async (
  req: Request,
  res: Response
) => {
  try {
    const { customer, project, estimated_value } = req.body;

    if (!customer || !project) {
      return res.status(400).json({
        message: "Customer and Project are required."
      });
    }

    if (estimated_value < 0) {
      return res.status(400).json({
        message: "Estimated value cannot be negative."
      });
    }

    const quote = await prisma.quoteRequest.create({
      data: {
        customer,
        project,
        estimated_value,
        status: "New"
      }
    });

    res.status(201).json(quote);

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: "Internal Server Error"
    });

  }
};

export const getQuotes = async (
  req: Request,
  res: Response
) => {

  try {

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 5;

    const quotes = await prisma.quoteRequest.findMany({
      skip: (page - 1) * limit,
      take: limit,
      orderBy: {
        created_date: "desc"
      }
    });

    const total = await prisma.quoteRequest.count();

    res.json({
      page,
      limit,
      total,
      data: quotes
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: "Internal Server Error"
    });

  }

};

export const getQuoteById = async (
  req: Request,
  res: Response
) => {

  try {

    const id = Number(req.params.id);

    const quote = await prisma.quoteRequest.findUnique({
      where: { id },
      include: {
        analysis: true
      }
    });

    if (!quote) {
      return res.status(404).json({
        message: "Quote not found"
      });
    }

    res.json(quote);

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: "Internal Server Error"
    });

  }

};

export const updateStatus = async (
  req: Request,
  res: Response
) => {

  try {

    const id = Number(req.params.id);

    const { status } = req.body;

    const allowedStatus = [
      "New",
      "In Review",
      "Needs Info",
      "Completed"
    ];

    if (!allowedStatus.includes(status)) {
      return res.status(400).json({
        message: "Invalid status"
      });
    }

    const updated = await prisma.quoteRequest.update({
      where: { id },
      data: { status }
    });

    res.json(updated);

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: "Internal Server Error"
    });

  }

};

export const analyzeQuote = async (
  req: Request,
  res: Response
) => {

  try {

    const id = Number(req.params.id);

    const quote = await prisma.quoteRequest.findUnique({
      where: { id }
    });

    if (!quote) {
      return res.status(404).json({
        message: "Quote not found"
      });
    }

    const ai = await analyzeQuoteAI();

    const existing = await prisma.analysisResult.findUnique({
      where: {
        quote_id: id
      }
    });

    if (existing) {
      return res.json(existing);
    }

    const result = await prisma.analysisResult.create({
      data: {
        quote_id: id,
        risk: ai.risk,
        confidence: ai.confidence,
        missing_items: ai.missing_items
      }
    });

    res.json(result);

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: "Internal Server Error"
    });

  }

};