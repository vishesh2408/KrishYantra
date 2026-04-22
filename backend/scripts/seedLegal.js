import mongoose from 'mongoose';
import dotenv from 'dotenv';
import LegalContent from '../models/LegalContent.js';

dotenv.config();

const legalData = [
    {
        type: 'privacy_policy',
        title: 'Privacy Policy',
        content: {
            sections: [
                {
                    title: 'Introduction',
                    body: 'Welcome to KrishYantra. Your privacy is critically important to us. This Privacy Policy describes how KrishYantra ("we", "us", or "our") collects, uses, and shares your personal and agricultural information when you use our web and mobile applications.\n\nBy accessing or using our services, you agree to the collection and use of information in accordance with this policy. We are committed to protecting the data you entrust to us using industry-standard security measures.'
                },
                {
                    title: 'Data We Collect',
                    body: 'We collect several types of information for various purposes to provide and improve our service to you.',
                    subsections: [
                        { title: 'Personal Information', content: '• Name and contact details\n• Account credentials (email/phone)\n• Profile information and preferences' },
                        { title: 'Agricultural Data', content: '• Land/Plot dimensions and location\n• Soil health and history records\n• Crop types and yield data' },
                        { title: 'Media & Sensor Data', content: '• Photos of crops for disease detection\n• GPS coordinates for precision farming\n• Device information and IP address' },
                        { title: 'Cookies & Analytics', content: 'We use cookies to maintain your session and analyze app performance to improve user experience.' }
                    ]
                },
                {
                    title: 'How We Use Your Data',
                    body: 'We utilize your information to enhance your farming experience and the accuracy of our AI models:',
                    list: [
                        'To provide personalized crop and fertilizer recommendations.',
                        'To train and improve our Machine Learning models for disease detection and yield prediction.',
                        'To facilitate communication between farmers and verified agronomists.',
                        'To process bug reports and ensure technical stability of the platform.'
                    ]
                },
                {
                    title: 'Data Sharing & Security',
                    body: 'We do not sell your personal data to third parties. Data is only shared with service providers necessary for app functionality (e.g., cloud hosting) or with agronomists when you explicitly request a consultation.'
                },
                {
                    title: 'Security Standard',
                    body: 'Your data is encrypted in transit and at rest. We implement strict access controls and regular security audits to prevent unauthorized access.'
                },
                {
                    title: 'Your Rights',
                    body: 'You have the right to access, correct, or delete your personal information at any time via the Settings page or by contacting our support team.'
                }
            ],
            footer: {
                officer: 'Contact Privacy Officer',
                settings: 'Manage Data Settings'
            }
        }
    },
    {
        type: 'data_safety',
        title: 'Data Safety',
        content: {
            introduction: 'Learn about how KrishYantra collects, uses, and protects your agricultural information to provide precision farming insights.',
            sections: [
                {
                    title: 'What data we collect',
                    body: 'Our platform requires specific data points to generate accurate regional predictions:',
                    subsections: [
                        { title: 'Personal Info', content: 'Name, email address, and phone number for account management.' },
                        { title: 'Location', content: 'Precise GPS coordinates of your plots for soil analysis and weather forecasting.' },
                        { title: 'App Activity', content: 'Interaction logs and crash reports to improve platform stability.' },
                        { title: 'Photos & Videos', content: 'Crop images uploaded for disease detection via our CNN models.' }
                    ]
                },
                {
                    title: 'How data is used',
                    body: 'Your data drives our core intelligence engines:',
                    list: [
                        'AI Model Training',
                        'Disease Diagnostics',
                        'Yield Optimization',
                        'Personalized Alerts'
                    ]
                },
                {
                    title: 'Is data shared?',
                    body: 'We prioritize your privacy. No data is shared with third-party advertisers.',
                    commitment: [
                        'No selling of personal data.',
                        'No third-party advertisements.',
                        'No financial information collection.'
                    ]
                },
                {
                    title: 'You are in control.',
                    body: 'Export your data, request deletion, or manage what you share directly from your account settings.'
                },
                {
                    title: 'Compliance & Standards',
                    body: 'We adhere to international data protection frameworks:',
                    standards: [
                        'Data Encryption',
                        'ISO 27001 Ready',
                        'GDPR Compliant'
                    ]
                }
            ],
            footer: {
                contact: 'Questions about data safety? Reach out to krishyantra2408@gmail.com'
            }
        }
    },
    {
        type: 'target_audience',
        title: 'Target Audience',
        content: {
            introduction: 'Age Groups & Usage Policies',
            sections: [
                {
                    title: 'Primary Users (18+)',
                    body: 'KrishYantra is primarily designed for adult users (18 years and older) who are professional farmers, agronomists, or agricultural researchers. Our platform provides advanced ML insights that require professional understanding of agricultural practices.',
                    roles: ['Professional Farmers', 'Agronomists', 'Agri-Researchers', '18+']
                },
                {
                    title: "Children's Privacy (COPPA)",
                    body: 'KrishYantra does not knowingly collect or solicit personal information from children under the age of 13. Our services are not directed to children.'
                },
                {
                    title: 'Notice to Parents',
                    body: 'If you believe that your child under 13 has provided us with personal information, please contact us at krishyantra2408@gmail.com. We will take steps to delete that information from our servers immediately.'
                },
                {
                    title: 'Usage Commitments',
                    body: 'All users agree to the following operational standards:',
                    list: [
                        'Users must provide accurate identity information.',
                        'Platform tools are intended for agricultural optimization only.',
                        'Commercial redistribution of AI insights requires explicit licensing.',
                        'Automated scraping of the marketplace is strictly prohibited.'
                    ]
                }
            ],
            footer: {
                note: '*Age requirements may vary by jurisdiction as per local laws (e.g., GDPR-K in Europe).'
            }
        }
    },
    {
        type: 'terms_of_service',
        title: 'Terms of Service',
        content: {
            sections: [
                {
                    title: 'Acceptance of Terms',
                    body: 'By using the KrishYantra platform, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our services. These terms apply to all visitors, users, and others who access the platform.'
                },
                {
                    title: 'AI Engine & Accuracy Disclaimer',
                    body: 'KrishYantra provides AI-driven agricultural insights. While we strive for high accuracy, the results (including disease diagnosis and yield prediction) should be taken as recommendations. KrishYantra is not responsible for any crop losses or financial decisions made based on these ML-generated insights.'
                },
                {
                    title: 'Intellectual Property',
                    body: 'Ownership of code, models, and data within our framework.',
                    subsections: [
                        { title: 'Our Content', content: 'All software, algorithms, designs, and AI models within the KrishYantra ML Framework are the exclusive property of KrishYantra.' },
                        { title: 'Your Content', content: 'You retain ownership of the specific data you upload (soil logs, photos). You grant us a license to use this data to improve our models.' }
                    ]
                },
                {
                    title: 'Prohibited Activities',
                    body: 'The following actions are strictly forbidden on the KrishYantra platform:',
                    numberedList: [
                        'Attempting to reverse-engineer our ML models or platform infrastructure.',
                        'Using the platform for any illegal activities or unauthorized agricultural testing.',
                        'Circumventing API rate limits or security headers.',
                        'Misrepresenting plot ownership or crop health data.'
                    ]
                },
                {
                    title: 'Termination',
                    body: 'We reserve the right to terminate or suspend your access to KrishYantra immediately, without prior notice or liability, for any reason whatsoever, including without limitation if you breach the Terms.'
                }
            ],
            footer: {
                text: 'KrishYantra ML Framework',
                contact: 'Questions? contact krishyantra2408@gmail.com'
            }
        }
    },
    {
        type: 'faq',
        title: 'Frequently Asked Questions',
        content: {
            faqs: [
                {
                    question: "What is KrishYantra?",
                    answer: "KrishYantra is an AI-powered agricultural platform designed to help farmers optimize their yields using machine learning, satellite data, and expert agronomist advice.",
                    icon: 'Sprout',
                    color: "#10B981"
                },
                {
                    question: "How do I add a new plot?",
                    answer: "Navigate to 'My Plots' from the dashboard, tap the '+' button, and enter your field details including name, area, and location. You can also trace your field on the map.",
                    icon: 'Zap',
                    color: "#3B82F6"
                },
                {
                    question: "Is my data secure?",
                    answer: "Yes, we use industry-standard encryption and secure cloud storage. Your personal information is never shared with third parties without your explicit consent.",
                    icon: 'Shield',
                    color: "#8B5CF6"
                },
                {
                    question: "How does disease detection work?",
                    answer: "Simply upload or take a photo of your affected crop. Our AI models analyze the image to identify potential diseases and recommend the appropriate treatment.",
                    icon: 'HelpCircle',
                    color: "#EF4444"
                },
                {
                    question: "Can I talk to a real agronomist?",
                    answer: "Yes! You can use the 'Consult Agronomist' feature to share your field reports with verified experts and receive personalized guidance for your crops.",
                    icon: 'MessageCircle',
                    color: "#F59E0B"
                }
            ]
        }
    }
];

const seedLegal = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/crop_recommendation_db');
        console.log('✅ Connected to MongoDB for seeding legal content');

        for (const item of legalData) {
            const lang = item.language || 'en';
            await LegalContent.findOneAndUpdate(
                { type: item.type, language: lang },
                {
                    ...item,
                    language: lang,
                    version: '1.2.8',
                    updatedAt: new Date()
                },
                { upsert: true, new: true }
            );
            console.log(`📄 Seeded/Updated: ${item.type} (${lang})`);
        }

        console.log('✨ Legal content seeding complete');
        process.exit();
    } catch (err) {
        console.error('❌ Error seeding legal content:', err.message);
        process.exit(1);
    }
};

seedLegal();
