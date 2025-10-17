const events = require("../data/events");
const { hasConflict, suggestTimes } = require("../utils/timeUtils");

exports.checkConflicts = (req, res) => {
  const proposedEvent = req.body;
  const conflicts = events.filter((e) => hasConflict(e, proposedEvent));

  if (conflicts.length > 0) {
    return res.status(200).json({
      message: "Conflict detected",
      conflicts,
      suggestions: suggestTimes(proposedEvent, events),
    });
  }

  events.push(proposedEvent);
  return res.status(201).json({ message: "No conflicts, event added successfully!" });
};

exports.suggestTimes = (req, res) => {
  const proposedEvent = req.body;
  const suggestions = suggestTimes(proposedEvent, events);
  return res.status(200).json({ suggestions });
};
