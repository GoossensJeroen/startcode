import { addDays, subDays } from 'date-fns';
import { Event } from '../../model/event';
import { User } from '../../model/user';
import eventDb from '../../repository/event.db';
import userDb from '../../repository/user.db';
import eventService from '../../service/event.service';

// Mock functions
let mockEventDbGetEventById: jest.Mock;
let mockEventDbGetEventsByOrganiserId: jest.Mock;
let mockEventDbGetAllEvents: jest.Mock;
let mockEventDbCreateEvent: jest.Mock;
let mockUserDbGetUserById: jest.Mock;

// Base data
const organiser = new User({
    id: 1,
    firstName: 'Jane',
    lastName: 'Doe',
    email: 'jane.doe@doe.com',
    password: 'Jane123',
    isOrganiser: true,
    role: 'ORGANISER',
});

beforeEach(() => {
    mockEventDbGetEventById = jest.fn();
    mockEventDbGetEventsByOrganiserId = jest.fn();
    mockEventDbGetAllEvents = jest.fn();
    mockEventDbCreateEvent = jest.fn();
    mockUserDbGetUserById = jest.fn();
});

afterEach(() => {
    jest.clearAllMocks();
});



// getEventById

test('given an existing event id, when getEventById is called, then the event is returned', async () => {
    // given
    const mockEvent = new Event({
        createdAt: new Date(),
        updatedAt: new Date(),
        name: 'Test Event',
        description: 'Description',
        date: addDays(new Date(), 1),
        location: 'Leuven',
        organiser,
        attendees: [],
    });
    eventDb.getEventById = mockEventDbGetEventById.mockResolvedValue(mockEvent);

    // when
    const result = await eventService.getEventById(1);

    // then
    expect(mockEventDbGetEventById).toHaveBeenCalledTimes(1);
    expect(mockEventDbGetEventById).toHaveBeenCalledWith(1);
    expect(result).toBe(mockEvent);
});


// getEventsByOrganiserId

test('given an organiser id, when getEventsByOrganiserId is called, then returns organiser events', async () => {
    // given
    const mockEvents = [
        new Event({
            createdAt: new Date(),
            updatedAt: new Date(),
            name: 'Event 1',
            description: 'Desc 1',
            date: addDays(new Date(), 2),
            location: 'Brussel',
            organiser,
            attendees: [],
        }),
    ];
    eventDb.getEventsByOrganiserId =
        mockEventDbGetEventsByOrganiserId.mockResolvedValue(mockEvents);

    // when
    const result = await eventService.getEventsByOrganiserId(organiser.getId()!);

    // then
    expect(mockEventDbGetEventsByOrganiserId).toHaveBeenCalledWith({ organiserId: organiser.getId() });
    expect(result).toEqual(mockEvents);
});


// createEvent

test('given an event date in the past, when createEvent is called, then an error is thrown', async () => {
    // given
    const data = {
        name: 'Too late event',
        description: 'Past event',
        date: subDays(new Date(), 1),
        location: 'Leuven',
        organiserId: 1,
    };
    userDb.getUserById = mockUserDbGetUserById.mockResolvedValue(organiser);

    // when
    const create = async () => await eventService.createEvent(data);

    // then
    await expect(create).rejects.toThrow('Event date must be in the future');
});

test('given organiser has event on same day, when createEvent is called, then an error is thrown', async () => {
    // given
    const eventDate = addDays(new Date(), 3);
    const existingEvent = new Event({
        createdAt: new Date(),
        updatedAt: new Date(),
        name: 'Existing',
        description: 'Existing event',
        date: eventDate,
        location: 'Hasselt',
        organiser,
        attendees: [],
    });

    const data = {
        name: 'Allready something to do',
        description: 'Duplication day',
        date: eventDate,
        location: 'Hasselt',
        organiserId: organiser.getId()!,
    };

    userDb.getUserById = mockUserDbGetUserById.mockResolvedValue(organiser);
    eventDb.getEventsByOrganiserId =
        mockEventDbGetEventsByOrganiserId.mockResolvedValue([existingEvent]);

    // when
    const create = async () => await eventService.createEvent(data);

    // then
    await expect(create).rejects.toThrow('You already have an event scheduled on this date.');
});