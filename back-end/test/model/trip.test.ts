import { Trip } from '../../model/trip';
import { User } from '../../model/user';

// --- VALIDATION TESTS ---
test('given: missing destination, when: trip is created, then: throws validation error', () => {
    // given
    const organiser = new User({ id: 1, firstName: 'Alice', lastName: 'Smith', email: 'alice@example.com', password: 'password123', isOrganiser: true, role: 'ORGANISER' });
    const tripData = {
        createdAt: new Date(),
        updatedAt: new Date(),
        destination: '',
        startDate: new Date('2025-12-01'),
        endDate: new Date('2025-12-10'),
        description: 'Holiday trip',
        organiser,
        attendees: [],
    };

    // when / then
    expect(() => new Trip(tripData)).toThrow('Destination is required');
});

test('given: start date after end date, when: trip is created, then: throws validation error', () => {
    // given
    const organiser = new User({ id: 1, firstName: 'Alice', lastName: 'Smith', email: 'alice@example.com', password: 'password123', isOrganiser: true, role: 'ORGANISER' });
    const tripData = {
        createdAt: new Date(),
        updatedAt: new Date(),
        destination: 'Paris',
        startDate: new Date('2025-12-10'),
        endDate: new Date('2025-12-01'),
        description: 'Holiday trip',
        organiser,
        attendees: [],
    };

    // when / then
    expect(() => new Trip(tripData)).toThrow('End date must be after start date');
});

test('given: organiser is not an organiser, when: trip is created, then: throws validation error', () => {
    // given
    const nonOrganiser = new User({ id: 2, firstName: 'Bob', lastName: 'Brown', email: 'bob@example.com', password: 'password123', isOrganiser: false, role: 'CLIENT' });
    const tripData = {
        createdAt: new Date(),
        updatedAt: new Date(),
        destination: 'Paris',
        startDate: new Date('2025-12-01'),
        endDate: new Date('2025-12-10'),
        description: 'Holiday trip',
        organiser: nonOrganiser,
        attendees: [],
    };

    // when / then
    expect(() => new Trip(tripData)).toThrow('User must be an organiser to organise trips');
});

test('given: a trip and an attendee, when: attendee is added and removed, then: attendance updates correctly', () => {
    // given
    const organiser = new User({ id: 1, firstName: 'Alice', lastName: 'Smith', email: 'alice@example.com', password: 'password123', isOrganiser: true, role: 'ORGANISER' });
    const attendee = new User({ id: 2, firstName: 'Bob', lastName: 'Brown', email: 'bob@example.com', password: 'password123', isOrganiser: false, role: 'CLIENT' });
    const trip = new Trip({
        createdAt: new Date(),
        updatedAt: new Date(),
        destination: 'Paris',
        startDate: new Date('2025-12-01'),
        endDate: new Date('2025-12-10'),
        description: 'Holiday trip',
        organiser,
        attendees: [],
    });

    // when
    trip.addAttendee(attendee);

    // then
    expect(trip.isUserAttending(attendee.getId()!)).toBe(true);

    // when
    trip.removeAttendee(attendee.getId()!);

    // then
    expect(trip.isUserAttending(attendee.getId()!)).toBe(false);
});