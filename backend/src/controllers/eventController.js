const Event = require("../models/Event");
const Booking = require("../models/Booking");

// 🔹 Create Event (Admin)
exports.createEvent = async (req, res) => {
  try {
    const { title, description, date, location, availableSeats } = req.body;

    if (!title || !date || !location || !availableSeats) {
      return res.status(400).json({ message: "All required fields must be provided" });
    }

    const event = new Event({
      title,
      description,
      date,
      location,
      availableSeats,
      createdBy: req.user.id,
    });

    await event.save();
    res.status(201).json({ message: "Event created successfully", event });
  } catch (error) {
    console.error("Create Event Error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// 🔹 Update Event (Admin)
exports.updateEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const event = await Event.findByIdAndUpdate(id, updates, { new: true });
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    res.json({ message: "Event updated", event });
  } catch (error) {
    console.error("Update Event Error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// 🔹 Delete Event (Admin)
exports.deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;

    const event = await Event.findByIdAndDelete(id);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    res.json({ message: "Event deleted successfully" });
  } catch (error) {
    console.error("Delete Event Error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// 🔹 Get All Events (Public)
exports.getEvents = async (req, res) => {
  try {
    const events = await Event.find();
    res.json(events);
  } catch (error) {
    console.error("Get Events Error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// 🔹 Get Single Event (Public)
exports.getEventById = async (req, res) => {
  try {
    const { id } = req.params;
    const event = await Event.findById(id);

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    res.json(event);
  } catch (error) {
    console.error("Get Event Error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// 🔹 Search Events by location/date
exports.searchEvents = async (req, res) => {
  try {
    const { location, date } = req.query;
    const query = {};

    if (location) query.location = location;
    if (date) query.date = new Date(date);

    const events = await Event.find(query);
    res.json(events);
  } catch (error) {
    console.error("Search Error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// 🔹 Analytics / Stats
exports.getStats = async (req, res) => {
  try {
    const totalEvents = await Event.countDocuments();
    const totalBookings = await Booking.countDocuments();

    const popular = await Booking.aggregate([
      { $group: { _id: "$event", totalSeats: { $sum: "$seats" } } },
      { $sort: { totalSeats: -1 } },
      { $limit: 1 },
      {
        $lookup: {
          from: "events",
          localField: "_id",
          foreignField: "_id",
          as: "eventDetails",
        },
      },
      { $unwind: "$eventDetails" },
    ]);

    res.json({
      totalEvents,
      totalBookings,
      mostPopularEvent: popular[0] || null,
    });
  } catch (error) {
    console.error("Stats Error:", error);
    res.status(500).json({ message: "Server error" });
  }
};