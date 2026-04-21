'use client';

import { useState, useEffect, useRef } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

const DEFAULT_CITIES = [
    // Telangana
    "Hyderabad", "Warangal", "Nizamabad", "Khammam", "Karimnagar", "Ramagundam", "Mahbubnagar", "Nalgonda", "Adilabad", "Suryapet", "Siddipet", "Jagtial", "Secunderabad",
    // Andhra Pradesh
    "Visakhapatnam", "Vijayawada", "Guntur", "Nellore", "Kurnool", "Rajahmundry", "Kakinada", "Tirupati", "Anantapur", "Kadapa", "Eluru", "Ongole", "Nandyal", "Machilipatnam", "Adoni", "Tenali", "Proddatur", "Chittoor", "Hindupur", "Bhimavaram", "Madanapalle", "Guntakal", "Srikakulam", "Dharmavaram", "Gudivada", "Narasaraopet", "Tadipatri", "Tadepalligudem", "Amaravati",
    // Karnataka
    "Bengaluru", "Mysuru", "Hubballi-Dharwad", "Mangaluru", "Belagavi", "Davanagere", "Ballari", "Vijayapura", "Shivamogga", "Tumakuru", "Raichur", "Bidar", "Hosapete", "Hassan", "Udupi",
    // Tamil Nadu
    "Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem", "Tirunelveli", "Erode", "Vellore", "Thoothukudi", "Dindigul", "Thanjavur", "Nagercoil", "Kanchipuram", "Kumbakonam",
    // Kerala
    "Thiruvananthapuram", "Kochi", "Kozhikode", "Kollam", "Thrissur", "Kannur", "Alappuzha", "Kottayam", "Palakkad",
    // Other Major Indian Cities
    "Mumbai", "Pune", "Nagpur", "Nashik", "Delhi", "New Delhi", "Jaipur", "Jodhpur", "Udaipur", "Ahmedabad", "Surat", "Vadodara", "Rajkot", "Indore", "Bhopal", "Lucknow", "Kanpur", "Agra", "Varanasi", "Kolkata", "Bhubaneswar", "Guwahati", "Patna", "Ranchi", "Chandigarh", "Raipur", "Dehradun"
];

interface CityDropdownProps {
    value: string;
    onChange: (city: string) => void;
}

export default function CityDropdown({ value, onChange }: CityDropdownProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [customCities, setCustomCities] = useState<string[]>([]);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const stored = localStorage.getItem('custom_cities');
        if (stored) {
            try {
                setCustomCities(JSON.parse(stored));
            } catch(e) {}
        }
    }, []);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const allCities = Array.from(new Set([...DEFAULT_CITIES, ...customCities])).sort();
    const filteredCities = allCities.filter(c => c.toLowerCase().includes(value.toLowerCase()));

    const handleSelect = (city: string) => {
        onChange(city);
        setIsOpen(false);
    };

    const handleAddCustom = (newCity: string) => {
        if (!newCity.trim()) return;
        
        // Capitalize first letter of each word
        const formattedCity = newCity
            .trim()
            .split(' ')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
            .join(' ');

        onChange(formattedCity);
        
        if (!allCities.map(c => c.toLowerCase()).includes(formattedCity.toLowerCase())) {
            const updated = [...customCities, formattedCity];
            setCustomCities(updated);
            localStorage.setItem('custom_cities', JSON.stringify(updated));
        }
        setIsOpen(false);
    };

    return (
        <div className="relative" ref={containerRef}>
            <div className="w-full bg-zinc-900/50 border border-zinc-700/50 rounded-lg px-3 py-2.5 text-sm focus-within:ring-2 focus-within:ring-blue-500/50 focus-within:border-blue-500/50 focus-within:bg-zinc-900 flex items-center justify-between transition-all">
                <input 
                    type="text"
                    className="bg-transparent border-none outline-none w-full text-zinc-100 placeholder:text-zinc-600"
                    placeholder="Search or enter city..."
                    value={value}
                    onChange={(e) => {
                        onChange(e.target.value);
                        setIsOpen(true);
                    }}
                    onFocus={() => setIsOpen(true)}
                    onBlur={() => {
                        setTimeout(() => {
                            if (value.trim() && !allCities.map(c => c.toLowerCase()).includes(value.trim().toLowerCase())) {
                                handleAddCustom(value);
                            }
                        }, 200);
                    }}
                />
                <button 
                    type="button" 
                    onClick={() => setIsOpen(!isOpen)}
                    className="p-1 -mr-2 text-zinc-500 hover:text-zinc-300 transition-colors"
                >
                    <ChevronDown size={16} />
                </button>
            </div>

            {isOpen && (
                <div className="absolute z-[100] w-full mt-1 bg-zinc-900 border border-zinc-800 rounded-lg shadow-xl overflow-hidden max-h-60 flex flex-col">
                    <div className="overflow-y-auto flex-1 p-1">
                        {filteredCities.length > 0 ? (
                            filteredCities.map((city) => (
                                <button
                                    key={city}
                                    type="button"
                                    onClick={() => handleSelect(city)}
                                    className={cn(
                                        "w-full text-left px-3 py-2 rounded text-sm hover:bg-zinc-800 transition-colors",
                                        value.toLowerCase() === city.toLowerCase() ? "bg-blue-600/20 text-blue-400" : "text-zinc-300"
                                    )}
                                >
                                    {city}
                                </button>
                            ))
                        ) : (
                            <div className="p-3 text-center text-sm text-zinc-500 flex flex-col gap-2">
                                <span>No cities found.</span>
                                {value.trim() && (
                                    <button 
                                        type="button"
                                        onClick={() => handleAddCustom(value)}
                                        className="bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 rounded text-xs font-semibold transition-colors"
                                    >
                                        Add "{value}"
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                    {filteredCities.length > 0 && value.trim() && !filteredCities.find(c => c.toLowerCase() === value.trim().toLowerCase()) && (
                        <div className="border-t border-zinc-800 p-1">
                            <button 
                                type="button"
                                onClick={() => handleAddCustom(value)}
                                className="w-full text-left px-3 py-2 rounded text-sm hover:bg-zinc-800 text-blue-400 transition-colors font-medium flex items-center justify-between"
                            >
                                <span className="truncate pr-2">Add "{value}"</span>
                                <span className="text-[10px] uppercase font-bold text-zinc-500 bg-zinc-950 px-1.5 py-0.5 rounded">New</span>
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
