import { Router } from "express";
import { PostController } from "./../../controller/v1/post";
import { newPostRouter } from "./post";
import { NotFoundException } from "../../exception/not-found-exception";
import { ERROR_CODES } from "../../../constant/error";
import { newHealthRouter } from "./health";

export const newV1Router = async ({
    postController,
}: {
    postController: PostController;
}): Promise<Router> => {
    const v1 = Router();
    v1.use("/health", await newHealthRouter());
    v1.use("/posts", await newPostRouter(postController));

    v1.use((req) => {
        const path = `${req.baseUrl}${req.path}`;
        console.log(`not_found_for_v1`, req.method, path);
        throw new NotFoundException(ERROR_CODES.E_PAGE_NOT_FOUND, "", [
            `Cannot ${req.method} ${path}`,
        ]);
    });

    return v1;
};
