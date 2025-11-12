import eventDB from '../repository/event.db';
import userDB from '../repository/user.db';
import { Event } from '../model/event';
import { User } from '../model/user';
import eventDb from '../repository/event.db';
import userDb from '../repository/user.db';

const getAllEvents = async (): Promise<Event[]> => eventDb.getAllEvents();

const getEventById = async (id: number): Promise<Event | null> => {
    return eventDb.getEventById(id);
};

const getEventsByOrganiserId = async (organiserId: number): Promise<Event[]> => {
    return eventDb.getEventsByOrganiserId({ organiserId });
};

const getUpcomingEvents = async (): Promise<Event[]> => {
  const allEvents = await eventDb.getAllEvents();
  const now = new Date();
  return allEvents.filter((event) => event.getDate() > now);
};

const createEvent = async (data: {
  name: string;
  description: string;
  date: Date;
  location: string;
  organiserId: number;
}): Promise<Event> => {

 const organiser = await userDb.getUserById({ id: data.organiserId });
  if (!organiser) {
    throw new Error(`Organiser with ID ${data.organiserId} not found`);
  }

  const eventDate = new Date(data.date);
  const now = new Date();

  if (eventDate <= now) {
    throw new Error("Event date must be in the future");
  }

  const organiserEvents = await eventDb.getEventsByOrganiserId({ organiserId: data.organiserId });

  const normalizeToDate = (d: Date) => {
    const date = new Date(d);
    date.setHours(0, 0, 0, 0);
    return date.getTime();
  };

  const newEventDay = normalizeToDate(eventDate);

  const hasConflict = organiserEvents.some((event) => {
    const existingEventDay = normalizeToDate(new Date(event.getDate()));
    return existingEventDay === newEventDay;
  });

  if (hasConflict) {
    throw new Error("You already have an event scheduled on this date.");
  }

  const newEvent = new Event({
    createdAt: new Date(),
    updatedAt: new Date(),
    name: data.name,
    description: data.description,
    date: eventDate,
    location: data.location,
    organiser,
    attendees: [],
  });

  const savedEvent = await eventDb.createEvent(newEvent);
  return savedEvent;
};


export default {
    getAllEvents,
    getEventById,
    getEventsByOrganiserId,
    getUpcomingEvents,
    createEvent,
};
