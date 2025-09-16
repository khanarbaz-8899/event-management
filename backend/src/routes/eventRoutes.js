const express = require("express");
const router = express.Router();
const {
  createEvent,
  updateEvent,
  deleteEvent,
  getEvents,
  getEventById,
  searchEvents,
  getStats,
} = require("../controllers/eventController");

const authMiddleware = require("../middleware/authMiddleware");
const { isAdmin } = require("../middleware/authMiddleware");

//  Public Routes
router.get("/", getEvents);
router.get("/search", searchEvents);
router.get("/stats", getStats);
router.get("/:id", getEventById);

//  Admin Routes
router.post("/", authMiddleware, isAdmin, createEvent);
router.put("/:id", authMiddleware, isAdmin, updateEvent);
router.delete("/:id", authMiddleware, isAdmin, deleteEvent);

module.exports = router;