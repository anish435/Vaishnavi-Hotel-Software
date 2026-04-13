import { Room, RoomType } from '@/types';

export const FLOORS = [1, 2, 3, 4];
export const ROOMS_PER_FLOOR = 5;

// Updated prices
export const ROOM_PRICES: Record<RoomType, number> = {
    PREMIUM: 2500,
    EXECUTIVE: 2000,
    SINGLE: 1500,
};

// Extra Guest Charge (Inclusive of Tax)
export const EXTRA_GUEST_PRICE = 500;

export const INITIAL_ROOMS: Room[] = [];

FLOORS.forEach((floor) => {
    for (let i = 1; i <= ROOMS_PER_FLOOR; i++) {
        const roomNumber = `${floor}0${i}`;
        let type: RoomType = 'SINGLE';
        if (i === 3 || i === 4) type = 'EXECUTIVE';
        if (i === 5) type = 'PREMIUM';

        INITIAL_ROOMS.push({
            id: roomNumber,
            number: roomNumber,
            floor,
            type,
            baseRent: ROOM_PRICES[type],
            status: 'AVAILABLE',
        });
    }
});
