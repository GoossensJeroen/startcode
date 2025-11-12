type Role = 'ORGANISER' | 'CLIENT'

type EventInput = {
    id?: number;
    name: string;
    description: string;
    date: Date;
    location: string;
    organiser: UserInput;
    attendees?: UserInput[];
};

type UserInput = {
    id?: number;
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    isOrganiser: boolean;
    role?: Role
};

type AuthenticationResponse = {
    token: string;
    id: number;
    firstName: string;
    lastName: string;
    role: 'ORGANISER' | 'CLIENT';
};

export { UserInput, AuthenticationResponse, EventInput, Role };
