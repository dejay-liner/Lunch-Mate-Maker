import { Router, type IRouter } from "express";
import healthRouter from "./health";
import lunchesRouter from "./lunches";

const router: IRouter = Router();

router.use(healthRouter);
router.use(lunchesRouter);

export default router;
