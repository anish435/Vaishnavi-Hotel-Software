import { useState, useEffect } from 'react';

/**
 * A custom hook to persist form state to localStorage.
 * Restores data on mount and synchronizes changes back to localStorage automatically.
 * 
 * @param key The unique localStorage key to save this form's data under
 * @param initialValue The default state of the form
 * @returns [formData, setFormData, clearDraft]
 */
export function usePersistentForm<T>(key: string, initialValue: T) {
    const [formData, setFormData] = useState<T>(initialValue);
    const [isLoaded, setIsLoaded] = useState(false);

    // Rehydrate from localStorage on initial load
    useEffect(() => {
        const saved = localStorage.getItem(key);
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                // If it's an object, merge with initial to preserve new fields added to schema
                if (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) {
                    setFormData(prev => ({ ...prev, ...parsed }));
                } else {
                    setFormData(parsed);
                }
            } catch (e) {
                console.error(`Failed to parse persisted form data for key: ${key}`, e);
            }
        }
        setIsLoaded(true);
    }, [key]);

    // Persist to localStorage on change, but only after initial load completes
    useEffect(() => {
        if (isLoaded) {
            localStorage.setItem(key, JSON.stringify(formData));
        }
    }, [key, formData, isLoaded]);

    // Clear the persisted draft and reset form
    const clearDraft = () => {
        localStorage.removeItem(key);
        setFormData(initialValue);
    };

    return [formData, setFormData, clearDraft] as const;
}
