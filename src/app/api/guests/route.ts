import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function POST(request: Request) {
    try {
        const newGuest = await request.json();
        
        // Resolve absolute path to the static JSON file
        const filePath = path.join(process.cwd(), 'src', 'lib', 'mockGuests.json');
        
        // Read existing array
        let guests = [];
        if (fs.existsSync(filePath)) {
            const fileData = fs.readFileSync(filePath, 'utf8');
            guests = JSON.parse(fileData);
        }
        
        // Check if phone number already exists to avoid true duplicates
        const exists = guests.some((g: any) => g.phone1 === newGuest.phone1);
        
        if (!exists) {
            // Push incoming guest 
            guests.push(newGuest);
            
            // Overwrite JSON file with updated array
            fs.writeFileSync(filePath, JSON.stringify(guests, null, 4));
        }

        return NextResponse.json({ success: true, message: 'JSON updated successfully.' });
    } catch (error) {
        console.error('Failed to update mockGuests.json:', error);
        return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 });
    }
}
