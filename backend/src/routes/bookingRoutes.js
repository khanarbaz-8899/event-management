const express = require("express");
const router = express.Router();
const { bookEvent, cancelBooking, getMyEvents } = require("../controllers/bookingController");
const authMiddleware = require("../middlewares/authMiddleware");

//  Book an event
router.post("/:id/book", authMiddleware, bookEvent);

//  Cancel booking
router.delete("/:id/cancel", authMiddleware, cancelBooking);

//  Get my booked events
router.get("/myevents", authMiddleware, getMyEvents);

module.exports = router;