import { Router } from "express";
import { eventController } from "./event.controller";
import authMiddleware from "../../middleware/auth.middleware";
import authorizeRoles from "../../middleware/role.middleware";

const router = Router();

router.post('/', authMiddleware, authorizeRoles('organizer'), eventController.createEvent);
router.get('/', eventController.getAllEvents)
router.get("/:id", eventController.getEventById);
router.patch('/:id', authMiddleware, authorizeRoles('organizer'), eventController.updateEvent);
router.delete(
    "/:id",
    authMiddleware,
    authorizeRoles("organizer"),
    eventController.deleteEvent
);


export const eventRoutes = router