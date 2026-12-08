export interface GuideMemory {
  flow?: 'create_profile';
  accountType?: 'vendor' | 'service_provider';
  goods?: string;
}

type Lang3 = 'en' | 'te' | 'hi';

interface Faq {
  id: string;
  keys: string[];
  en: string;
  te: string;
  hi: string;
}

const FAQ: Faq[] = [
  {
    id: 'what',
    keys: ['what is locallift', 'what is local lift', 'who are you', 'ఏమిటి', 'क्या है'],
    en: 'LocalLift AI helps street vendors and local service providers build a digital identity. You speak or type your real details, review what we draft, then publish a public page with your products, a QR code and contact buttons.',
    te: 'LocalLift AI వీధి విక్రేతలు మరియు స్థానిక సేవలవారికి డిజిటల్ గుర్తింపు ఇస్తుంది. మీరు మీ నిజమైన వివరాలు మాట్లాడి లేదా టైప్ చేసి, డ్రాఫ్ట్ చూసి, ఉత్పత్తులు, QR కోడ్ మరియు కాల్ బటన్లతో పబ్లిక్ పేజీని ప్రచురించవచ్చు.',
    hi: 'LocalLift AI सड़क विक्रेताओं और स्थानीय सेवा प्रदाताओं को डिजिटल पहचान बनाने में मदद करता है। आप अपनी असली जानकारी बोलते या लिखते हैं, ड्राफ्ट जाँचते हैं, फिर प्रोडक्ट, QR कोड और संपर्क बटन वाली सार्वजनिक पेज प्रकाशित करते हैं।',
  },
  {
    id: 'register',
    keys: ['how does registration', 'how to register', 'create account', 'sign up', 'నమోదు', 'रजिस्टर'],
    en: 'Open Get Started. Choose Street Vendor or Local Service Provider. Enter your name, phone, email for sign-in, and password. Then add your business name, category, what you sell, hours and location. You can speak each answer and edit it. Review everything, then submit. A password is required and is never saved in the “continue later” draft.',
    te: 'Get Started తెరవండి. స్ట్రీట్ వెండర్ లేదా లోకల్ సర్వీస్ ప్రొవైడర్ ఎంచుకోండి. పేరు, ఫోన్, సైన్-ఇన్ కోసం ఇమెయిల్ మరియు పాస్‌వర్డ్ ఇవ్వండి. తర్వాత వ్యాపార పేరు, వర్గం, మీరు అమ్మేవి, సమయాలు మరియు చిరునామా జోడించండి. ప్రతి సమాధానం మాట్లాడి సవరించవచ్చు. చివర చూసి సమర్పించండి.',
    hi: 'Get Started खोलें। स्ट्रीट वेंडर या लोकल सर्विस प्रोवाइडर चुनें। नाम, फ़ोन, साइन-इन के लिए ईमेल और पासवर्ड भरें। फिर व्यापार का नाम, श्रेणी, आप क्या बेचते हैं, समय और पता जोड़ें। हर जवाब बोलकर बदल सकते हैं। अंत में जाँचकर जमा करें।',
  },
  {
    id: 'vendor',
    keys: ['street vendor', 'vendor register', 'వీధి', 'విక్రేత', 'स्ट्रीट वेंडर'],
    en: 'Choose Street Vendor on the first registration step. This fits stalls, carts and small shops. You will then add what you sell, prices only if you type them, and your location.',
    te: 'మొదటి దశలో స్ట్రీట్ వెండర్ ఎంచుకోండి. ఇది స్టాల్స్, బండ్లు మరియు చిన్న షాపులకు. తర్వాత మీరు అమ్మేవి, మీరు టైప్ చేసిన ధరలు మరియు ప్రదేశం జోడిస్తారు.',
    hi: 'पहले चरण में स्ट्रीट वेंडर चुनें। यह ठेले, गाड़ी और छोटी दुकानों के लिए है। फिर आप जो बेचते हैं, आपके लिखे दाम और जगह जोड़ेंगे।',
  },
  {
    id: 'service',
    keys: ['service provider', 'local service', 'tailor', 'electrician', 'సేవ', 'सेवा प्रदाता'],
    en: 'Choose Local Service Provider if you offer work such as tailoring, repairs, tuition or home services. Describe the services you actually provide. Do not add prices you have not decided.',
    te: 'టైలరింగ్, రిపేర్, ట్యూషన్ లేదా ఇంటి సేవలు అయితే లోకల్ సర్వీస్ ప్రొవైడర్ ఎంచుకోండి. మీరు నిజంగా చేసే సేవలు మాత్రమే రాయండి. నిర్ణయించని ధరలు వేయకండి.',
    hi: 'सिलाई, मरम्मत, ट्यूशन या घरेलू सेवा हो तो लोकल सर्विस प्रोवाइडर चुनें। केवल वही सेवाएँ लिखें जो आप सच में देते हैं। जो दाम तय नहीं, वे न जोड़ें।',
  },
  {
    id: 'profile',
    keys: ['business profile', 'create my profile', 'create profile', 'digital identity', 'ప్రొఫైల్', 'प्रोफ़ाइल'],
    en: 'After your account exists, open AI Studio. Speak or type only facts about your business. Edit the draft, approve it, then add products in the catalogue. Publish from the dashboard when the name and phone are filled in. Customers then open your public link.',
    te: 'ఖాతా తర్వాత AI Studio తెరవండి. వ్యాపారం గురించి నిజమైన విషయాలు మాత్రమే చెప్పండి. డ్రాఫ్ట్ సవరించి ఆమోదించండి, కేటలాగ్‌లో వస్తువులు జోడించండి. పేరు మరియు ఫోన్ ఉంటే డాష్‌బోర్డ్ నుండి ప్రచురించండి.',
    hi: 'खाते के बाद AI Studio खोलें। केवल अपने व्यापार के सच्चे तथ्य बोलें या लिखें। ड्राफ्ट बदलकर स्वीकार करें, कैटलॉग में चीज़ें जोड़ें। नाम और फ़ोन होने पर डैशबोर्ड से प्रकाशित करें।',
  },
  {
    id: 'voice',
    keys: ['voice registration', 'microphone', 'speech', 'speak', 'వాయిస్', 'आवाज़'],
    en: 'On registration and in AI Studio, tap the microphone and allow access. Chrome and Edge support Indian languages best. The words appear in a box you can edit before they are saved. If the browser has no speech recognition, type instead. Audio file upload needs an OpenAI key on the server.',
    te: 'నమోదు మరియు AI Studio లో మైక్రోఫోన్ నొక్కి అనుమతి ఇవ్వండి. Chrome మరియు Edge భారతీయ భాషలకు మంచివి. మాటలు ఒక పెట్టెలో వస్తాయి, సేవ్ చేసే ముందు సవరించండి. సపోర్ట్ లేకపోతే టైప్ చేయండి.',
    hi: 'रजिस्ट्रेशन और AI Studio में माइक्रोफ़ोन दबाएँ और अनुमति दें। भारतीय भाषाओं के लिए Chrome और Edge बेहतर हैं। शब्द एक बॉक्स में आते हैं, सहेजने से पहले बदल लें। सपोर्ट न हो तो टाइप करें।',
  },
  {
    id: 'translate',
    keys: ['translate', 'translation', 'అనువాద', 'अनुवाद'],
    en: 'Open Translate from the menu. Pick the language you speak and the language you want. Speak or type, then Translate. You can hear the result, copy it, swap languages and clear history. Odia and Assamese can be recognised as speech in Chrome, but this translator does not claim written translation for them unless a provider returns a real result.',
    te: 'మెనూలో Translate తెరవండి. మీరు మాట్లాడే భాష మరియు కావలసిన భాష ఎంచుకోండి. మాట్లాడండి లేదా టైప్ చేసి Translate నొక్కండి. ఫలితం వినవచ్చు, కాపీ చేయవచ్చు, భాషలు మార్చవచ్చు.',
    hi: 'मेनू में Translate खोलें। अपनी बोलने वाली भाषा और लक्ष्य भाषा चुनें। बोलें या टाइप करें, फिर Translate दबाएँ। परिणाम सुन सकते हैं, कॉपी कर सकते हैं और भाषाएँ बदल सकते हैं।',
  },
  {
    id: 'products',
    keys: ['add product', 'products and services', 'catalogue', 'catalog', 'కేటలాగ్', 'उत्पाद'],
    en: 'From the dashboard, open your catalogue. Add a name, the price you charge, a category and optional photos. Use “Draft from entered facts” to make a plain description from those fields only. Nothing is published until you save it.',
    te: 'డాష్‌బోర్డ్ నుండి కేటలాగ్ తెరవండి. పేరు, మీ ధర, వర్గం మరియు కావాలంటే ఫోటోలు జోడించండి. “Draft from entered facts” మీరు ఇచ్చిన వివరాలతో మాత్రమే వివరణ రాస్తుంది. సేవ్ చేస్తేనే భద్రమవుతుంది.',
    hi: 'डैशबोर्ड से कैटलॉग खोलें। नाम, अपना दाम, श्रेणी और चाहें तो फ़ोटो जोड़ें। “Draft from entered facts” केवल आपके भरे तथ्यों से विवरण बनाता है। सेव करने पर ही यह बचता है।',
  },
  {
    id: 'photos',
    keys: ['upload photo', 'product photo', 'image', 'ఫోటో', 'फ़ोटो'],
    en: 'In the catalogue form, use the photo box and pick an image from your phone or computer. It uploads to your private storage and appears on the public profile only after you save the item and the profile is published.',
    te: 'కేటలాగ్ ఫారమ్‌లో ఫోటో పెట్టె నుండి చిత్రం ఎంచుకోండి. అది మీ స్టోరేజీకి వెళ్తుంది. ఐటమ్ సేవ్ చేసి ప్రొఫైల్ ప్రచురిస్తేనే పబ్లిక్ పేజీలో కనిపిస్తుంది.',
    hi: 'कैटलॉग फ़ॉर्म में फ़ोटो बॉक्स से चित्र चुनें। वह आपके स्टोरेज में जाता है। आइटम सेव हो और प्रोफ़ाइल प्रकाशित हो, तभी सार्वजनिक पेज पर दिखता है।',
  },
  {
    id: 'qr',
    keys: ['qr code', 'qr', 'scan'],
    en: 'Publish your profile, then open the QR card on the dashboard. The code points at a trackable link ending in /qr. Download the PNG or use the print view. A scan is counted when someone opens that link. Downloading the image is not counted as a scan.',
    te: 'ప్రొఫైల్ ప్రచురించాక డాష్‌బోర్డ్‌లో QR కార్డు తెరవండి. కోడ్ /qr తో ముగిసే లింక్‌ను తెరుస్తుంది. PNG దించుకోండి లేదా ప్రింట్ చూడండి. ఎవరైనా ఆ లింక్ తెరిస్తే స్కాన్ లెక్క.',
    hi: 'प्रोफ़ाइल प्रकाशित करने के बाद डैशबोर्ड पर QR कार्ड खोलें। कोड /qr वाले लिंक को खोलता है। PNG डाउनलोड करें या प्रिंट दृश्य लें। कोई वह लिंक खोले तो स्कैन गिना जाता है।',
  },
  {
    id: 'pdf',
    keys: ['pdf', 'download profile'],
    en: 'On your public profile or dashboard, use the PDF download. It includes the details, products and QR code already saved on your profile. If a field is empty, it is left out rather than filled with a guess.',
    te: 'పబ్లిక్ ప్రొఫైల్ లేదా డాష్‌బోర్డ్‌లో PDF దించుకోండి. అందులో మీరు సేవ్ చేసిన వివరాలు, వస్తువులు మరియు QR ఉంటాయి. ఖాళీగా ఉన్నది ఊహించి రాయము.',
    hi: 'सार्वजनिक प्रोफ़ाइल या डैशबोर्ड पर PDF डाउनलोड करें। इसमें आपके सहेजे विवरण, चीज़ें और QR होते हैं। खाली जगह अनुमान से नहीं भरी जाती।',
  },
  {
    id: 'share',
    keys: ['share', 'whatsapp share', 'copy link', 'షేర్', 'शेयर'],
    en: 'Copy the profile link from the dashboard or public page, or use the device share sheet. WhatsApp sharing opens a message with your public link. The other person sees only what you have published.',
    te: 'డాష్‌బోర్డ్ లేదా పబ్లిక్ పేజీ నుండి లింక్ కాపీ చేయండి లేదా షేర్ వాడండి. WhatsApp మీ పబ్లిక్ లింక్‌తో సందేశం తెరుస్తుంది. మీరు ప్రచురించినది మాత్రమే కనిపిస్తుంది.',
    hi: 'डैशबोर्ड या सार्वजनिक पेज से लिंक कॉपी करें या शेयर करें। WhatsApp आपके सार्वजनिक लिंक के साथ संदेश खोलता है। लोग केवल प्रकाशित जानकारी देखते हैं।',
  },
  {
    id: 'contact',
    keys: ['customers contact', 'call button', 'how can customers', 'కాల్', 'कॉल'],
    en: 'On the public profile, customers see Call and WhatsApp only if you saved a phone number. Call opens the phone dialler. WhatsApp opens a chat to your WhatsApp number. Both clicks are stored as analytics events.',
    te: 'మీరు ఫోన్ సేవ్ చేస్తే పబ్లిక్ పేజీలో కాల్ మరియు WhatsApp కనిపిస్తాయి. కాల్ డయలర్ తెరుస్తుంది. WhatsApp చాట్ తెరుస్తుంది. రెండు క్లిక్‌లు లెక్కలో ఉంటాయి.',
    hi: 'फ़ोन सेव होने पर सार्वजनिक पेज पर कॉल और WhatsApp दिखते हैं। कॉल डायलर खोलता है। WhatsApp चैट खोलता है। दोनों क्लिक आँकड़ों में जाते हैं।',
  },
  {
    id: 'analytics',
    keys: ['analytics', 'profile views', 'dashboard analytics', 'వీక్షణ', 'एनालिटिक्स'],
    en: 'The dashboard counts real events: profile visits, QR opens of the /qr link, call clicks and WhatsApp clicks. Demonstration profiles are labelled separately and are not your customers. If you have no visits yet, the numbers stay at zero.',
    te: 'డాష్‌బోర్డ్ నిజమైన ఘటనలు లెక్కిస్తుంది: ప్రొఫైల్ సందర్శనలు, /qr లింక్, కాల్ మరియు WhatsApp క్లిక్‌లు. డెమో ప్రొఫైల్స్ వేరుగా గుర్తు. సందర్శనలు లేకపోతే సున్నా ఉంటుంది.',
    hi: 'डैशबोर्ड असली घटनाएँ गिनता है: प्रोफ़ाइल विज़िट, /qr लिंक, कॉल और WhatsApp क्लिक। डेमो प्रोफ़ाइल अलग चिह्नित हैं। विज़िट न हों तो संख्या शून्य रहती है।',
  },
  {
    id: 'edit',
    keys: ['edit profile', 'update profile', 'change phone', 'సవరించ', 'संपादित'],
    en: 'Open the dashboard while signed in. You can change business details, phone, photos, products, prices and availability. Only your own account can edit that data. Publish again if you had unpublished the page.',
    te: 'సైన్ ఇన్ అయి డాష్‌బోర్డ్ తెరవండి. వ్యాపార వివరాలు, ఫోన్, ఫోటోలు, వస్తువులు, ధరలు మార్చవచ్చు. మీ ఖాతా మాత్రమే ఈ డేటా సవరిస్తుంది.',
    hi: 'साइन इन होकर डैशबोर्ड खोलें। व्यापार विवरण, फ़ोन, फ़ोटो, चीज़ें और दाम बदल सकते हैं। केवल आपका खाता यह डेटा बदल सकता है।',
  },
  {
    id: 'attract',
    keys: ['attract customers', 'more customers', 'కస్టమర్', 'ग्राहक'],
    en: 'Put the QR code where people already stand, such as your stall or counter. Share the same link on WhatsApp status. Keep your name, hours and a clear list of what you sell on the profile. I will not invent offers or reviews for you.',
    te: 'QR కోడ్‌ను స్టాల్ లేదా కౌంటర్ దగ్గర పెట్టండి. అదే లింక్ WhatsApp స్టేటస్‌లో పంచుకోండి. ప్రొఫైల్‌లో పేరు, సమయాలు మరియు మీరు అమ్మేవి స్పష్టంగా ఉంచండి. ఆఫర్లు లేదా రివ్యూలు నేను కల్పించను.',
    hi: 'QR कोड वहीं लगाएँ जहाँ लोग खड़े होते हैं, जैसे ठेला या काउंटर। वही लिंक WhatsApp स्टेटस पर डालें। प्रोफ़ाइल पर नाम, समय और आप क्या बेचते हैं साफ़ रखें। मैं ऑफ़र या समीक्षा नहीं गढ़ूँगा।',
  },
  {
    id: 'describe',
    keys: ['describe my shop', 'business description', 'how should i describe'],
    en: 'Say what you sell, where you sit or serve, and your real hours. Example shape: “I sell vegetables in Guntur from 7am to 11am.” Use your own place and hours. AI Studio can turn that sentence into a tidy description after you check it.',
    te: 'మీరు ఏమి అమ్ముతారు, ఎక్కడ ఉంటారు, నిజమైన సమయాలు చెప్పండి. ఉదాహరణ ఆకారం: “నేను గుంటూరులో ఉదయం 7 నుండి 11 వరకు కూరగాయలు అమ్ముతాను.” మీ ప్రదేశం మీరు పెట్టండి.',
    hi: 'बताएँ आप क्या बेचते हैं, कहाँ बैठते हैं और असली समय क्या है। उदाहरण रूप: “मैं गुंटूर में सुबह 7 से 11 सब्ज़ी बेचता हूँ।” अपनी जगह और समय खुद लिखें।',
  },
  {
    id: 'promote',
    keys: ['promote', 'promotion', 'social media'],
    en: 'A useful post has your business name, one real product or service, your area and how to contact you. Write those four facts in AI Studio’s content assistant. It will not add discounts or awards unless you typed them.',
    te: 'మంచి పోస్ట్‌లో వ్యాపార పేరు, ఒక నిజమైన వస్తువు, ప్రాంతం మరియు సంప్రదింపు ఉంటాయి. ఆ నాలుగు AI Studio కంటెంట్ అసిస్టెంట్‌లో రాయండి. మీరు రాయని డిస్కౌంట్ లేదా అవార్డు రాదు.',
    hi: 'अच्छे पोस्ट में व्यापार का नाम, एक असली चीज़, इलाका और संपर्क होता है। ये चार बातें AI Studio कंटेंट असिस्टेंट में लिखें। आपने न लिखा हो तो छूट या पुरस्कार नहीं जोड़ा जाएगा।',
  },
  {
    id: 'whatsapp',
    keys: ['whatsapp advertisement', 'whatsapp message', 'whatsapp ad'],
    en: 'A WhatsApp message can be: your name, what you offer, your area, and your phone. Generate it in AI Studio from saved facts, edit it, then copy it into WhatsApp yourself. I cannot send it for you.',
    te: 'WhatsApp సందేశంలో మీ పేరు, మీరు ఇచ్చేది, ప్రాంతం మరియు ఫోన్ ఉండొచ్చు. AI Studio లో సేవ్ చేసిన విషయాలతో తయారు చేసి, సవరించి, మీరే WhatsApp లో కాపీ చేయండి. నేను పంపలేను.',
    hi: 'WhatsApp संदेश में आपका नाम, आप क्या देते हैं, इलाका और फ़ोन हो सकता है। AI Studio में सहेजे तथ्यों से बनाएँ, बदलें, फिर खुद WhatsApp में चिपकाएँ। मैं भेज नहीं सकता।',
  },
  {
    id: 'catalogue-help',
    keys: ['organize', 'organise catalogue', 'product catalogue'],
    en: 'Group items by type, such as Tiffin, Sweets or Repairs. Use the same price style, for example “₹40 / plate”. Mark unavailable items instead of deleting them if they will return. One photo per item is enough to start.',
    te: 'వస్తువులను రకం ప్రకారం విడదీయండి, ఉదాహరణకు టిఫిన్, మిఠాయి లేదా రిపేర్. ధర శైలి ఒకేలా ఉంచండి, “₹40 / ప్లేట్”. తిరిగి వచ్చేవి తొలగించకుండా అందుబాటులో లేదు అని గుర్తించండి.',
    hi: 'चीज़ों को प्रकार से बाँटें, जैसे टिफिन, मिठाई या मरम्मत। दाम एक तरह लिखें, “₹40 / प्लेट”। जो बाद में आएगी उसे हटाने के बजाय अनुपलब्ध चिह्नित करें।',
  },
  {
    id: 'digital',
    keys: ['digital presence', 'online presence', 'improve my'],
    en: 'Finish your profile name, description, hours, phone and at least three products or services. Publish, then put the QR on your stall and share the link once with regular customers. Check the dashboard after a few days for real visits.',
    te: 'పేరు, వివరణ, సమయాలు, ఫోన్ మరియు కనీసం మూడు వస్తువులు పూర్తి చేయండి. ప్రచురించి, QR ను స్టాల్‌పై పెట్టి, రెగ్యులర్ కస్టమర్లకు లింక్ పంపండి. కొన్ని రోజుల తర్వాత డాష్‌బోర్డ్ చూడండి.',
    hi: 'नाम, विवरण, समय, फ़ोन और कम से कम तीन चीज़ें पूरी करें। प्रकाशित करें, QR ठेले पर लगाएँ और नियमित ग्राहकों को लिंक भेजें। कुछ दिनों बाद डैशबोर्ड देखें।',
  },
  {
    id: 'explain',
    keys: ['explain my services', 'explain services', 'tell customers'],
    en: 'Use short lines a customer can repeat: the service, the area you cover, and how to book by call or WhatsApp. Leave out years of experience or certificates unless you have typed them yourself.',
    te: 'కస్టమర్ చెప్పుకోగలిగే చిన్న వాక్యాలు వాడండి: సేవ, మీరు కవర్ చేసే ప్రాంతం, కాల్ లేదా WhatsApp ద్వారా ఎలా అడగాలి. మీరు రాయని అనుభవం లేదా సర్టిఫికెట్ వద్దు.',
    hi: 'छोटी पंक्तियाँ लिखें जो ग्राहक दोहरा सके: सेवा, आप किस इलाके में जाते हैं, और कॉल या WhatsApp से कैसे बुलाना है। अनुभव या प्रमाणपत्र तभी लिखें जब आपने खुद दिया हो।',
  },
];

const PAGE_HINT: Record<string, Record<Lang3, string>> = {
  register: {
    en: 'You are on registration. Choose vendor or service provider, then fill only the facts you know. Email is required because sign-in uses it.',
    te: 'మీరు నమోదు పేజీలో ఉన్నారు. వెండర్ లేదా సేవ ఎంచుకుని, మీకు తెలిసిన విషయాలు మాత్రమే పూరించండి. సైన్-ఇన్ కోసం ఇమెయిల్ అవసరం.',
    hi: 'आप रजिस्ट्रेशन पर हैं। वेंडर या सेवा चुनें और जो बातें आपको पता हैं वही भरें। साइन-इन के लिए ईमेल ज़रूरी है।',
  },
  studio: {
    en: 'You are in AI Studio. Speak or type facts, edit the draft, then approve. Descriptions are saved only when you press approve.',
    te: 'మీరు AI Studio లో ఉన్నారు. విషయాలు చెప్పి, డ్రాఫ్ట్ సవరించి, ఆమోదించండి. ఆమోదిస్తేనే సేవ్ అవుతుంది.',
    hi: 'आप AI Studio में हैं। तथ्य बोलें या लिखें, ड्राफ्ट बदलें, फिर स्वीकार करें। स्वीकार करने पर ही सेव होता है।',
  },
  dashboard: {
    en: 'You are on the dashboard. Views, QR scans, calls and WhatsApp clicks here come from saved events. Zero means no events yet, not a sample number.',
    te: 'మీరు డాష్‌బోర్డ్‌లో ఉన్నారు. వీక్షణలు, QR, కాల్ మరియు WhatsApp ఇక్కడ సేవ్ అయిన ఘటనలు. సున్నా అంటే ఇంకా ఘటనలు లేవు.',
    hi: 'आप डैशबोर्ड पर हैं। व्यू, QR, कॉल और WhatsApp यहाँ सहेजी घटनाएँ हैं। शून्य का अर्थ है अभी कोई घटना नहीं।',
  },
  catalogue: {
    en: 'You are in the catalogue. Add a name and your real price before drafting a description.',
    te: 'మీరు కేటలాగ్‌లో ఉన్నారు. వివరణకు ముందు పేరు మరియు నిజమైన ధర ఇవ్వండి.',
    hi: 'आप कैटलॉग में हैं। विवरण से पहले नाम और असली दाम लिखें।',
  },
  publicProfile: {
    en: 'You are on a public profile. Call and WhatsApp use the number the owner published. Share copies this page link.',
    te: 'మీరు పబ్లిక్ ప్రొఫైల్‌లో ఉన్నారు. కాల్ మరియు WhatsApp యజమాని ప్రచురించిన నంబర్ వాడతాయి.',
    hi: 'आप सार्वजनिक प्रोफ़ाइल पर हैं। कॉल और WhatsApp मालिक का प्रकाशित नंबर इस्तेमाल करते हैं।',
  },
  translate: {
    en: 'You are in Translate. Pick source and target, then speak or type. History stays on this device for your account when you are signed in.',
    te: 'మీరు అనువాదంలో ఉన్నారు. మూలం మరియు లక్ష్య భాష ఎంచుకుని మాట్లాడండి లేదా టైప్ చేయండి.',
    hi: 'आप अनुवाद में हैं। स्रोत और लक्ष्य भाषा चुनकर बोलें या टाइप करें।',
  },
  home: {
    en: 'You are on the home page. Get Started opens registration. Explore Businesses opens labelled demonstration profiles, not live customer data.',
    te: 'మీరు హోమ్ పేజీలో ఉన్నారు. ప్రారంభించండి నమోదును తెరుస్తుంది. వ్యాపారాలు చూడండి అనేది గుర్తు పెట్టిన డెమో ప్రొఫైల్స్.',
    hi: 'आप होम पेज पर हैं। शुरू करें रजिस्ट्रेशन खोलता है। व्यापार देखें लेबल वाले डेमो प्रोफ़ाइल खोलता है।',
  },
  assistant: {
    en: 'You are on the assistant page. I can explain LocalLift and suggest small-business steps. I cannot save your profile from this chat.',
    te: 'మీరు సహాయకుడి పేజీలో ఉన్నారు. LocalLift గురించి వివరించగలను. ఈ చాట్ నుండి ప్రొఫైల్ సేవ్ చేయలేను.',
    hi: 'आप सहायक पेज पर हैं। मैं LocalLift समझा सकता हूँ। इस चैट से प्रोफ़ाइल सेव नहीं कर सकता।',
  },
  about: {
    en: 'You are on the About page. It describes who LocalLift is for. Registration still happens on Get Started.',
    te: 'మీరు పరిచయ పేజీలో ఉన్నారు. నమోదు Get Started లో జరుగుతుంది.',
    hi: 'आप परिचय पेज पर हैं। रजिस्ट्रेशन शुरू करें पर होता है।',
  },
};

function scriptLang(text: string): Lang3 | 'other' {
  if (/[\u0C00-\u0C7F]/.test(text)) return 'te';
  if (/[\u0900-\u097F]/.test(text)) return 'hi';
  if (/[A-Za-z]/.test(text)) return 'en';
  return 'other';
}

export function replyLanguage(message: string, uiLang: string): string {
  const m = message.toLowerCase();
  if (/in english|into english|ఇంగ్లీషులో|अंग्रेज़ी में/.test(m)) return 'en';
  if (/in telugu|into telugu|తెలుగులో|तेलुगु में/.test(m)) return 'te';
  if (/in hindi|into hindi|హిందీలో|हिंदी में|हिन्दी में/.test(m)) return 'hi';
  const script = scriptLang(message);
  if (script === 'te' || script === 'hi') return script;
  if (uiLang === 'te' || uiLang === 'hi' || uiLang === 'en') return uiLang;
  return uiLang || 'en';
}

function pack(lang: string, faq: Faq): string {
  if (lang === 'te') return faq.te;
  if (lang === 'hi') return faq.hi;
  return faq.en;
}

function clarify(lang: string): string {
  if (lang === 'te') {
    return 'నాకు ప్రశ్న పూర్తిగా అర్థం కాలేదు. మీరు నమోదు, అనువాదం, QR కోడ్ లేదా వస్తువుల గురించి అడగాలనుకుంటున్నారా? ఒక ఉదాహరణ: “QR కోడ్ ఎలా తీసుకోవాలి?”';
  }
  if (lang === 'hi') {
    return 'मुझे सवाल पूरा समझ नहीं आया। क्या आप रजिस्ट्रेशन, अनुवाद, QR कोड या उत्पादों के बारे में पूछना चाहते हैं? उदाहरण: “QR कोड कैसे डाउनलोड करें?”';
  }
  return 'I am not sure what you need yet. Do you want help with registration, translation, a QR code, or your products? For example: “How do I download my QR code?”';
}

function pageNote(page: string, lang: string): string {
  const row = PAGE_HINT[page];
  if (!row) return '';
  if (lang === 'te') return row.te;
  if (lang === 'hi') return row.hi;
  if (lang === 'en') return row.en;
  return '';
}

function findFaq(message: string): Faq | undefined {
  const m = message.toLowerCase();
  let best: Faq | undefined;
  let score = 0;
  for (const faq of FAQ) {
    for (const key of faq.keys) {
      if (m.includes(key) && key.length > score) {
        best = faq;
        score = key.length;
      }
    }
  }
  return best;
}

export function guideReply(
  message: string,
  ctx: { page: string; uiLang: string; memory: GuideMemory }
): { reply: string; memory: GuideMemory; lang: string; faqId?: string } {
  const lang = replyLanguage(message, ctx.uiLang);
  const text = message.trim();
  const lower = text.toLowerCase();
  let memory = { ...ctx.memory };

  if (!text) {
    return { reply: clarify(lang === 'te' || lang === 'hi' ? lang : 'en'), memory, lang };
  }

  if (memory.flow === 'create_profile' && !memory.accountType) {
    if (/vendor|stall|cart|street|విక్రేత|వెండర్|वेंडर|ठेला/.test(lower)) {
      memory = { ...memory, accountType: 'vendor' };
      const reply =
        lang === 'te'
          ? 'మంచిది. మీరు ఏ వస్తువులు అమ్ముతారు? ఉదాహరణ: కూరగాయలు. నేను ధరలు కల్పించను.'
          : lang === 'hi'
            ? 'ठीक है। आप कौन सी चीज़ें बेचते हैं? उदाहरण: सब्ज़ी। मैं दाम नहीं गढ़ूँगा।'
            : 'Great. What do you sell? For example: vegetables. I will not invent prices.';
      return { reply, memory, lang };
    }
    if (/service|tailor|repair|electrician|సేవ|सेवा|दर्जी/.test(lower)) {
      memory = { ...memory, accountType: 'service_provider' };
      const reply =
        lang === 'te'
          ? 'మంచిది. మీరు ఏ సేవ చేస్తారు? ఉదాహరణ: కుట్టు పని.'
          : lang === 'hi'
            ? 'ठीक है। आप कौन सी सेवा देते हैं? उदाहरण: सिलाई।'
            : 'Great. What service do you provide? For example: stitching.';
      return { reply, memory, lang };
    }
  }

  if (memory.flow === 'create_profile' && memory.accountType && !memory.goods && text.length > 1 && !findFaq(text)) {
    memory = { ...memory, goods: text };
    const kind = memory.accountType === 'vendor' ? 'street vendor' : 'service provider';
    const reply =
      lang === 'te'
        ? `నేను “${text}” అని విన్నాను. దీన్ని నమోదు ఫారమ్‌లో మీరే ఉంచాలి — నేను ఫారమ్‌ను ఇక్కడి నుండి సేవ్ చేయను. వాయిస్ లేదా టెక్స్ట్ తో Get Started కొనసాగించండి. మీరు ${kind === 'street vendor' ? 'వీధి విక్రేత' : 'సేవల వ్యక్తి'}.`
        : lang === 'hi'
          ? `मैंने “${text}” सुना। इसे रजिस्ट्रेशन फ़ॉर्म में आप खुद रखें — मैं यहाँ से फ़ॉर्म सेव नहीं करता। Get Started पर आवाज़ या टेक्स्ट से आगे बढ़ें।`
          : `I heard “${text}”. Put that in the registration form yourself — I have not saved it from this chat. Continue with Get Started using voice or text. You chose ${kind}.`;
    return { reply, memory, lang };
  }

  if (/create (my |a )?business profile|business profile/.test(lower) || /ప్రొఫైల్ ఎలా/.test(text)) {
    memory = { flow: 'create_profile' };
    const reply =
      lang === 'te'
        ? 'సహాయం చేస్తాను. ముందు చెప్పండి: మీరు వీధి విక్రేతా లేదా స్థానిక సేవల వ్యక్తా?'
        : lang === 'hi'
          ? 'मैं मदद करूँगा। पहले बताएँ: आप स्ट्रीट वेंडर हैं या लोकल सर्विस प्रोवाइडर?'
          : 'I can help you. First, are you a street vendor or a local service provider?';
    return { reply, memory, lang };
  }

  const faq = findFaq(text);
  if (faq) {
    const note = pageNote(ctx.page, lang);
    const body = pack(lang, faq);
    const reply = note && (faq.id === 'what' || ctx.page === 'register' || ctx.page === 'studio' || ctx.page === 'dashboard')
      ? `${body}\n\n${note}`
      : body;
    return { reply, memory, lang, faqId: faq.id };
  }

  if (text.length < 12 || /^(help|hi|hello|hey|ok|okay|హాయ్|నమస్కారం|नमस्ते|मदद)$/i.test(text)) {
    const note = pageNote(ctx.page, lang);
    return { reply: [clarify(lang === 'te' || lang === 'hi' ? lang : 'en'), note].filter(Boolean).join('\n\n'), memory, lang };
  }

  const unknown =
    lang === 'te'
      ? 'ఇది నాకు తెలియదు. నేను LocalLift నమోదు, అనువాదం, కేటలాగ్, QR కోడ్ మరియు చిన్న వ్యాపార సలహాల గురించి సమాధానం ఇస్తాను. మీ ధరలు, చిరునామా లేదా రివ్యూలు నేను కల్పించను.'
      : lang === 'hi'
        ? 'यह मुझे नहीं पता। मैं LocalLift रजिस्ट्रेशन, अनुवाद, कैटलॉग, QR कोड और छोटे व्यापार के सुझाव बता सकता हूँ। मैं आपके दाम, पता या समीक्षा नहीं गढ़ता।'
        : 'I do not know that. I can explain LocalLift registration, translation, catalogues, QR codes and practical ideas for small shops. I will not invent your prices, address or reviews.';
  const note = pageNote(ctx.page, lang);
  return { reply: note ? `${unknown}\n\n${note}` : unknown, memory, lang };
}

export function draftFromFacts(
  kind: 'intro' | 'promo' | 'whatsapp' | 'social' | 'product',
  facts: {
    name?: string;
    category?: string;
    description?: string;
    products?: string;
    services?: string;
    hours?: string;
    city?: string;
    phone?: string;
    price?: string;
    extra?: string;
  }
): { text: string; missing: string[] } {
  const name = facts.name?.trim() ?? '';
  const missing: string[] = [];
  if (!name) missing.push('business or product name');
  const lines: string[] = [];
  if (name) lines.push(name);
  if (facts.category?.trim()) lines.push(`Category: ${facts.category.trim()}.`);
  if (facts.city?.trim()) lines.push(`Location: ${facts.city.trim()}.`);
  if (facts.hours?.trim()) lines.push(`Hours: ${facts.hours.trim()}.`);
  if (facts.products?.trim()) lines.push(`Products: ${facts.products.trim()}.`);
  if (facts.services?.trim()) lines.push(`Services: ${facts.services.trim()}.`);
  if (facts.price?.trim()) lines.push(`Price: ${facts.price.trim()}.`);
  if (facts.description?.trim()) lines.push(facts.description.trim());
  if (facts.extra?.trim()) lines.push(facts.extra.trim());
  if (facts.phone?.trim() && (kind === 'whatsapp' || kind === 'promo' || kind === 'social')) {
    lines.push(`Contact: ${facts.phone.trim()}.`);
  }
  if (lines.length === 0) {
    return {
      text: 'Add at least a name before generating. I will not invent a business name, price or address.',
      missing,
    };
  }
  const lead =
    kind === 'whatsapp'
      ? 'Hello.'
      : kind === 'social'
        ? ''
        : kind === 'promo'
          ? ''
          : kind === 'product'
            ? ''
            : '';
  const text = [lead, lines.join(' ')].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
  return {
    text: `${text} This text uses only the details you supplied.`,
    missing,
  };
}
