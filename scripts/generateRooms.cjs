const fs = require('fs');

const ROOM_PRICES = {
    PREMIUM: 2500,
    EXECUTIVE: 2000,
    SINGLE: 1500,
};

const rooms = [];

for (let floor = 1; floor <= 10; floor++) {
    for (let i = 1; i <= 10; i++) {
        // e.g. 101, 110, 1005 (if floor 10)
        let formattedI = i < 10 ? `0${i}` : `${i}`;
        const roomNumber = `${floor}${formattedI}`;
        
        let type = 'PREMIUM';
        const lastDigit = i % 10;
        if (lastDigit === 5) type = 'SINGLE';
        if (lastDigit === 1 || lastDigit === 4) type = 'EXECUTIVE';

        rooms.push({
            id: roomNumber,
            number: roomNumber,
            floor: floor,
            type: type,
            baseRent: ROOM_PRICES[type],
            status: 'AVAILABLE',
        });
    }
}

fs.writeFileSync('mock100Rooms.json', JSON.stringify(rooms, null, 2));
console.log('Successfully generated mock100Rooms.json with 100 valid test rooms.');
