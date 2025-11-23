import prisma from "@/lib/prisma";
import logger from "@/lib/logger";
import { NextResponse } from "next/server";

// Uptime calculation
const startTime = Date.now();

export async function GET() {
  const checks = {
    status: "healthy",
    timestamp: new Date().toISOString(),
    uptime: Math.floor((Date.now() - startTime) / 1000), // seconds
    version: process.env.npm_package_version || "0.1.0",
    environment: process.env.NODE_ENV || "development",
    checks: {
      database: { status: "unknown", latency: 0 },
      memory: { status: "unknown", usage: 0, limit: 0 },
    },
  };

  try {
    // Database Check
    const dbStart = Date.now();
    await prisma.$queryRaw`SELECT 1`;
    const dbLatency = Date.now() - dbStart;

    checks.checks.database = {
      status: dbLatency < 1000 ? "healthy" : "degraded",
      latency: dbLatency,
    };

    // Memory Check
    const memUsage = process.memoryUsage();
    const totalMem = memUsage.heapTotal;
    const usedMem = memUsage.heapUsed;
    const memPercent = (usedMem / totalMem) * 100;

    checks.checks.memory = {
      status: memPercent < 90 ? "healthy" : "degraded",
      usage: Math.round(usedMem / 1024 / 1024), // MB
      limit: Math.round(totalMem / 1024 / 1024), // MB
    };

    // Déterminer le status global
    const allHealthy = Object.values(checks.checks).every(
      (check) => check.status === "healthy"
    );
    checks.status = allHealthy ? "healthy" : "degraded";

    // Log
    logger.info(checks, "Health check");

    return NextResponse.json(checks, {
      status: checks.status === "healthy" ? 200 : 503,
    });
  } catch (error) {
    logger.error(error, "Health check failed");

    return NextResponse.json(
      {
        status: "unhealthy",
        timestamp: new Date().toISOString(),
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 503 }
    );
  }
}
