import { NextFunction, Request, Response } from "express";
import { ERROR_CODES } from "../../constant/error";
import { getIpAddress } from "../../utils/utility";
import { newRedisClient } from "../../infra/redis";
import { TooManyRequestException } from "../exception/too-many-request-exception";

type RedisClientType = Awaited<ReturnType<typeof newRedisClient>>;

interface RateLimitPolicy {
    limit: number;
    throttlingInSec: number;
}

const defaultRateLimit: Record<string, RateLimitPolicy> = {
    "GET:/api/v1/search/flight": {
        limit: 20,
        throttlingInSec: 120,
    },
    "GET:/api/v1/search/hotel": {
        limit: 30,
        throttlingInSec: 120,
    },
    default: {
        limit: 60,
        throttlingInSec: 120,
    },
};

const RATE_LIMIT_SCRIPT = `
    local count = redis.call("INCR", KEYS[1])
    redis.call("EXPIRE", KEYS[1], ARGV[1], "NX")
    return {count, redis.call("TTL", KEYS[1])}
`;

function getEndpoint(req: Request): string {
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

function getRateLimitKey(userId: string | null, ipAddress: string): string {
    return userId ? `user:${userId}` : `ip:${ipAddress}`;
}

async function verifyRateLimit(
    rateLimitPolicy: RateLimitPolicy,
    redisClient: RedisClientType,
    endpoint: string,
    rateLimitKey: string,
) {
    const { limit, throttlingInSec } = rateLimitPolicy;
    const key = `rate-limit:${rateLimitKey}:${endpoint}`;

    const [usedCount, resetInSec] = (await redisClient.eval(RATE_LIMIT_SCRIPT, {
        keys: [key],
        arguments: [throttlingInSec.toString()],
    })) as [number, number];

    return {
        rateLimitExceeded: usedCount > limit,
        remainingLimit: Math.max(limit - usedCount, 0),
        resetInSec,
    };
}

function setRateLimitHeaders(
    res: Response,
    remainingLimit: number,
    resetInSec: number,
    rateLimitExceeded: boolean,
): void {
    res.set("Rate-Limit-Remaining", remainingLimit.toString());
    res.set("Rate-Limit-Reset", resetInSec.toString());

    if (rateLimitExceeded) {
        res.set("Retry-After", Math.max(1, resetInSec).toString());
    }
}

export const newRateLimit =
    () =>
    async (req: Request, res: Response, next: NextFunction): Promise<any> => {
        try {
            const { id: userId } = req.user || { id: null };
            const { clientIp: ipAddress } = getIpAddress(req);

            const endpoint = getEndpoint(req);
            const rateLimitKey = getRateLimitKey(userId, ipAddress);

            const redisClient = await newRedisClient();

            const rateLimit =
                defaultRateLimit[endpoint] || defaultRateLimit.default;

            const { rateLimitExceeded, remainingLimit, resetInSec } =
                await verifyRateLimit(
                    rateLimit,
                    redisClient,
                    endpoint,
                    rateLimitKey,
                );

            setRateLimitHeaders(
                res,
                remainingLimit,
                resetInSec,
                rateLimitExceeded,
            );

            if (rateLimitExceeded) {
                throw new TooManyRequestException(
                    ERROR_CODES.E_TOO_MANY_REQUEST,
                );
            }

            next();
        } catch (err) {
            console.error(err);
            return next(err);
        }
    };
