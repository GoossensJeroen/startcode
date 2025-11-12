import { Trip } from '../model/trip';
import database from './database';
import { Trip as TripPrisma, User as UserPrisma } from '@prisma/client';

const getAllTrips = async (): Promise<Trip[]> => {
    const tripsPrisma = await database.trip.findMany({
        include: {
            organiser: true,
            attendees: true,
        },
    });

    return tripsPrisma.map((tripPrisma) =>
        Trip.from(tripPrisma as TripPrisma & { organiser: UserPrisma; attendees?: UserPrisma[] })
    );
};

const getTripById = async ({ id }: { id: number }): Promise<Trip | null> => {
  const tripPrisma = await database.trip.findUnique({
    where: { id },
    include: {
      organiser: true,
      attendees: true,
    },
  });

  if (!tripPrisma) return null;

  return Trip.from(tripPrisma as TripPrisma & { organiser: UserPrisma; attendees?: UserPrisma[] });
};



export default {
    getAllTrips,
    getTripById,
};
