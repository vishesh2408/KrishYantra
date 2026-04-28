import axios from 'axios';
import dotenv from 'dotenv';
dotenv.config();



export const getMarketPrices = async (state, district, market, commodity) => {
    try {
        const apiKey = process.env.DATA_GOV_IN_API_KEY;
        
        if (apiKey) {
            console.log("Fetching market data from OGD Platform API...");
            
            const params = {
                'api-key': apiKey,
                'format': 'json',
                'limit': 50, // Fetch up to 50 records
                'offset': 0
            };

            // Apply filters if provided
            if (state) {
                params['filters[state.keyword]'] = state; 
            }
            if (district) {
                params['filters[district]'] = district;
            }
            if (market) {
                params['filters[market]'] = market;
            }
            if (commodity) {
                params['filters[commodity]'] = commodity;
            }

            const response = await axios.get(process.env.DATA_GOV_IN_URL, { 
                params,
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
                },
                timeout: 5000 // 5 seconds timeout
            });
            
            if (response.data && response.data.records) {
                console.log(`Fetched ${response.data.records.length} records.`);
                return response.data.records.map(record => ({
                    state: record.state,
                    district: record.district,
                    market: record.market,
                    commodity: record.commodity,
                    min_price: record.min_price,
                    max_price: record.max_price,
                    modal_price: record.modal_price,
                    date: record.arrival_date,
                    is_live: true
                }));
            }
        }
        
        console.warn("API Key not found or API call failed. Using fallback data.");
        return getFallbackPrices(state, district, commodity);

    } catch (error) {
        console.error("Error fetching market prices:", error.message);
        console.log("Using fallback data due to API error.");
        return getFallbackPrices(state, district, commodity);
    }
};

// Robust Fallback Data for when Govt API is down
const getFallbackPrices = (state, district, commodity) => {
    const fallback = [
        { state: 'Punjab', district: 'Patiala', market: 'Patiala', commodity: 'Wheat', min_price: '2100', max_price: '2350', modal_price: '2275', date: '28/04/2026' },
        { state: 'Punjab', district: 'Moga', market: 'Moga', commodity: 'Rice', min_price: '3400', max_price: '3800', modal_price: '3650', date: '28/04/2026' },
        { state: 'Haryana', district: 'Karnal', market: 'Karnal', commodity: 'Wheat', min_price: '2150', max_price: '2400', modal_price: '2320', date: '28/04/2026' },
        { state: 'Uttar Pradesh', district: 'Agra', market: 'Agra', commodity: 'Potato', min_price: '800', max_price: '1100', modal_price: '950', date: '27/04/2026' },
        { state: 'Maharashtra', district: 'Nashik', market: 'Lasalgaon', commodity: 'Onion', min_price: '1200', max_price: '1800', modal_price: '1550', date: '27/04/2026' },
        { state: 'Gujarat', district: 'Rajkot', market: 'Rajkot', commodity: 'Cotton', min_price: '6500', max_price: '7200', modal_price: '6900', date: '28/04/2026' },
        { state: 'Madhya Pradesh', district: 'Indore', market: 'Indore', commodity: 'Soyabean', min_price: '4200', max_price: '4800', modal_price: '4600', date: '28/04/2026' },
        { state: 'Rajasthan', district: 'Jaipur', market: 'Jaipur', commodity: 'Mustard', min_price: '5100', max_price: '5600', modal_price: '5400', date: '27/04/2026' },
        { state: 'Karnataka', district: 'Gulbarga', market: 'Gulbarga', commodity: 'Arhar (Tur)', min_price: '6800', max_price: '7500', modal_price: '7250', date: '28/04/2026' }
    ];

    return fallback.filter(p => {
        if (state && p.state.toLowerCase() !== state.toLowerCase()) return false;
        if (district && p.district.toLowerCase() !== district.toLowerCase()) return false;
        if (commodity && !p.commodity.toLowerCase().includes(commodity.toLowerCase())) return false;
        return true;
    }).map(p => ({ ...p, is_live: false }));
};

// Helper to parse RSS roughly
const parseRSS = (xml) => {
    const items = [];
    const itemRegex = /<item>[\s\S]*?<\/item>/g;
    const titleRegex = /<title>(.*?)<\/title>/;
    const linkRegex = /<link>(.*?)<\/link>/;
    const dateRegex = /<pubDate>(.*?)<\/pubDate>/;
    const sourceRegex = /<source url=".*?">(.*?)<\/source>/;

    const matches = xml.match(itemRegex);
    if (matches) {
        matches.slice(0, 10).forEach((itemStr, index) => {
            const titleMatch = itemStr.match(titleRegex);
            const linkMatch = itemStr.match(linkRegex);
            const dateMatch = itemStr.match(dateRegex);
            const sourceMatch = itemStr.match(sourceRegex);

            if (titleMatch && linkMatch) {
                items.push({
                    id: index + 1,
                    title: titleMatch[1].replace('<![CDATA[', '').replace(']]>', ''),
                    url: linkMatch[1],
                    time: dateMatch ? new Date(dateMatch[1]).toLocaleDateString() : 'Recent',
                    source: sourceMatch ? sourceMatch[1] : 'Google News',
                    tag: 'Market'
                });
            }
        });
    }
    return items;
};

export const getMarketNews = async () => {
    try {
        console.log("Fetching Agriculture News...");
        const response = await axios.get(process.env.GOOGLE_NEWS_RSS_URL);
        return parseRSS(response.data);
    } catch (error) {
        console.error("Error fetching news:", error.message);
        return [];
    }
};

export const getMarketTrends = async (commodity) => {
     // The Gov API does not provide historical trend data easily.
     // We return empty to avoid mocking data.
     return [];
};
