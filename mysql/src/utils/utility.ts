import type { Request, Response } from "express";
import { ERROR_CODES, errorMessages } from "../constant/error";

export function retrieveErrorMessage(errorCode: ERROR_CODES): string {
    return errorMessages[`${errorCode}`].message;
}

export interface IpAddressInfo {
    clientIp: string;
    serverIps: string[];
}

export const getIpAddress = (req: Request): IpAddressInfo => {
    const clientIp = req.ip || req.socket.remoteAddress;
    const serverIps = req.ips;

    if (!clientIp) {
        throw new Error("Unable to determine client IP address");
    }

    return { clientIp, serverIps };
};

export const getEndpoint = (req: Request): string => {
    const routePath =
        typeof req.route?.path === "string" ? req.route.path : req.path;

    const path =
        `${req.baseUrl}${routePath}`.toLowerCase().replace(/\/+$/, "") || "/";

    const method =
        req.method === "HEAD" &&
        req.route?.methods?.get &&
        !req.route.methods.head
            ? "GET"
            : req.method.toUpperCase();

    return `${method}:${path}`;
}

export const setRateLimitHeaders = (
    res: Response,
    remainingLimit: number,
    resetInSec: number,
    rateLimitExceeded: boolean,
): void => {
    res.set("Rate-Limit-Remaining", remainingLimit.toString());
    res.set("Rate-Limit-Reset", resetInSec.toString());

    if (rateLimitExceeded) {
        res.set("Retry-After", Math.max(1, resetInSec).toString());
    }
}
