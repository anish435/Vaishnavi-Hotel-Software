import { Guest } from '@/types';
import { generateUUID } from './utils';

const firstNames = ['Aarav', 'Vihaan', 'Aditya', 'Sai', 'Arjun', 'Siddharth', 'Rahul', 'Karan', 'Rohan', 'Amit', 'Sneha', 'Neha', 'Pooja', 'Priya', 'Anjali', 'Kavya', 'Shruti', 'Swati', 'Megha', 'Divya'];
const lastNames = ['Sharma', 'Patel', 'Singh', 'Kumar', 'Das', 'Reddy', 'Rao', 'Gupta', 'Mehta', 'Trivedi', 'Joshi', 'Chauhan', 'Verma', 'Nair', 'Pillai'];
const cities = ['Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai', 'Kolkata', 'Pune', 'Ahmedabad', 'Jaipur', 'Lucknow'];
const companies = ['TCS', 'Infosys', 'Wipro', 'HCL', 'Cognizant', 'Reliance', 'Tata Motors', 'Mahindra', 'L&T', 'HDFC'];

export const generateMockGuests = (count: number = 100): Guest[] => {
    const guests: Guest[] = [];

    // Always include a fixed guaranteed test user
    guests.push({
        id: generateUUID(),
        name: "Test Admin",
        phone1: "9999999999",
        phone2: "",
        address: "123 testing avenue",
        city: "Hyderabad",
        nationality: "Indian",
        isForeigner: false,
        idProofType: "Aadhaar",
        idProofNumber: "123412341234",
        companyName: "Google",
        passportNumber: "",
        visaNumber: "",
    });

    for (let i = 0; i < count; i++) {
        const fn = firstNames[Math.floor(Math.random() * firstNames.length)];
        const ln = lastNames[Math.floor(Math.random() * lastNames.length)];
        const city = cities[Math.floor(Math.random() * cities.length)];
        const hasCompany = Math.random() > 0.5;
        const company = hasCompany ? companies[Math.floor(Math.random() * companies.length)] : '';
        const isForeigner = Math.random() > 0.95; // 5% chance foreigner
        const phone = '9' + Math.floor(100000000 + Math.random() * 900000000).toString(); // 10 digit Indian number

        guests.push({
            id: generateUUID(),
            name: `${fn} ${ln}`,
            phone1: phone,
            phone2: Math.random() > 0.7 ? '8' + Math.floor(100000000 + Math.random() * 900000000).toString() : '',
            address: `${Math.floor(Math.random() * 100) + 1}, Some Street Name`,
            city: city,
            nationality: isForeigner ? 'USA' : 'Indian',
            isForeigner: isForeigner,
            idProofType: isForeigner ? 'Passport' : (Math.random() > 0.5 ? 'Aadhaar' : 'PAN'),
            idProofNumber: isForeigner ? `P${Math.floor(10000000 + Math.random() * 90000000)}` : Math.floor(100000000000 + Math.random() * 900000000000).toString(),
            companyName: company,
            passportNumber: isForeigner ? `P${Math.floor(10000000 + Math.random() * 90000000)}` : '',
            visaNumber: isForeigner ? `V${Math.floor(10000000 + Math.random() * 90000000)}` : '',
        });
    }
    return guests;
};
