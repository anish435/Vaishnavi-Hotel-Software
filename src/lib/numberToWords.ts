export function numberToWords(num: number): string {
    const a = ['', 'one ', 'two ', 'three ', 'four ', 'five ', 'six ', 'seven ', 'eight ', 'nine ', 'ten ', 'eleven ', 'twelve ', 'thirteen ', 'fourteen ', 'fifteen ', 'sixteen ', 'seventeen ', 'eighteen ', 'nineteen '];
    const b = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

    const regex = /^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/;

    const getLT20 = (n: number) => a[Number(n)];
    const get20Plus = (n: string) => b[Number(n[0])] + ' ' + a[Number(n[1])];

    if (num === 0) return 'zero';

    const numStr = Math.floor(num).toString();
    if (numStr.length > 9) return 'overflow'; // Simple safeguard

    const generateWords = (n: number): string => {
        if (n < 20) return getLT20(n);
        if (n < 100) return get20Plus(n.toString());
        if (n < 1000) return generateWords(Math.floor(n / 100)) + 'hundred ' + generateWords(n % 100);
        if (n < 100000) return generateWords(Math.floor(n / 1000)) + 'thousand ' + generateWords(n % 1000);
        if (n < 10000000) return generateWords(Math.floor(n / 100000)) + 'lakh ' + generateWords(n % 100000);
        return generateWords(Math.floor(n / 10000000)) + 'crore ' + generateWords(n % 10000000);
    }

    return generateWords(num).trim().toUpperCase();
}
