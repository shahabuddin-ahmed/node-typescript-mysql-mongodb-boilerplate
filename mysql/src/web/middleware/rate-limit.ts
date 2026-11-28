import { NextFunction, Request, Response } from "express";
import { ERROR_CODES } from "../../constant/error";
import { getIpAddress, getEndpoint, setRateLimitHeaders } from "../../utils/utility";
import { newRedisClient } from "../../infra/redis";
import { TooManyRequestException } from "../exception/too-many-request-exception";

type RedisClientType = Awaited<ReturnType<typeof newRedisClient>>;

interface RateLimitPolicy {
    limit: number;
    throttlingInSec: number;
}

const defaultRateLimit: Record<string, RateLimitPolicy> = {
    "GET:/api/v1/search/flight": {
        limit: 2,
        throttlingInSec: 120,
    },
    "GET:/api/v1/search/hotel": {
        limit: 2,
        throttlingInSec: 120,
    },
    default: {
        limit: 60,
        throttlingInSec: 120,
    },
};

export const newRateLimit =
    () =>
    async (req: Request, res: Response, next: NextFunction): Promise<any> => {
        
    };
