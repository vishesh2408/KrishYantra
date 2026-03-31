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

            const response = await axios.get(process.env.DATA_GOV_IN_URL, { params });
            
            if (response.data && response.data.records) {
                console.log(`Fetched ${response.data.records.length} records.`);
                // Map the records to our expected format if needed, but the API fields seem standard:
                // state, district, market, commodity, variety, grade, arrival_date, min_price, max_price, modal_price
                return response.data.records.map(record => ({
                    state: record.state,
                    district: record.district,
                    market: record.market,
                    commodity: record.commodity,
                    min_price: record.min_price,
                    max_price: record.max_price,
                    modal_price: record.modal_price,
                    date: record.arrival_date
                }));
            }
        }
        
        
        console.warn("API Key not found or API call failed.");
        return [];

    } catch (error) {
        console.error("Error fetching market prices:", error.message);
        return [];
    }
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
