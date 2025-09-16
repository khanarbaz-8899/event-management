const Event = require("../models/Event");
const Booking = require("../models/Booking");

// 🔹 Book an Event
exports.bookEvent = async (req, res) => {
  try {
    const { id } = req.params; // eventId
    const { seats } = req.body;

    if (!seats || seats <= 0) {
      return res.status(400).json({ message: "Seats must be greater than 0" });
    }

    // Atomic update to prevent overbooking
    const event = await Event.findOneAndUpdate(
      { _id: id, availableSeats: { $gte: seats } },
      { $inc: { availableSeats: -seats } },
      { new: true }
    );

    if (!event) {
      return res.status(400).json({ message: "Not enough seats available" });
    }

    // Create booking
    const booking = new Booking({
      user: req.user.id,
      event: id,
      seats,
    });
    await booking.save();

    res.status(201).json({ message: "Booking successful", booking });
  } catch (error) {
    console.error("Booking Error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// 🔹 Cancel Booking
exports.cancelBooking = async (req, res) => {
  try {
    const { id } = req.params; // eventId

    const booking = await Booking.findOne({ user: req.user.id, event: id });
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // Increment available seats back
    await Event.findByIdAndUpdate(id, { $inc: { availableSeats: booking.seats } });

    await Booking.findByIdAndDelete(booking._id);

    res.json({ message: "Booking cancelled successfully" });
  } catch (error) {
    console.error("Cancel Error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// 🔹 Get My Booked Events
exports.getMyEvents = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user.id }).populate("event");

    res.json({
      events: bookings.map((b) => ({
        id: b.event._id,
        title: b.event.title,
        date: b.event.date,
        location: b.event.location,
        seats: b.seats,
      })),
    });
  } catch (error) {
    console.error("MyEvents Error:", error);
    res.status(500).json({ message: "Server error" });
  }
};
