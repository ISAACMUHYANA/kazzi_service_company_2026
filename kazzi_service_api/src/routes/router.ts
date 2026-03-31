import express from "express";
import authRouter from "./auth.routes";
import cooperativeRouter from "./cooperative.routes";
import userRouter from "./user.routes";
import siteRouter from "./site.routes";
import pageRouter from "./page.routes";
import blogRouter from "./blog.routes";
import contentBlockRouter from "./contentBlock.routes";
import uploadRouter from "./upload.routes";

const Router = express.Router();

/**
 * @swagger
 * /:
 *   get:
 *     summary: Health check endpoint
 *     tags: [Health]
 *     description: Returns a welcome message to verify the API is running
 *     responses:
 *       200:
 *         description: Successful response
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Hello World!
 */
Router.get("/", (req, res) => {
    res.json({ message: "Hello World!" });
});

// API Routes
Router.use("/api/auth", authRouter);
Router.use("/api/upload", uploadRouter);
Router.use("/api/sites", siteRouter);
Router.use("/api/pages", pageRouter);
Router.use("/api/blog", blogRouter);
Router.use("/api/blocks", contentBlockRouter);
Router.use("/api/cooperatives", cooperativeRouter);
Router.use("/api/users", userRouter);

export default Router;