export interface FAQ {
  question: string;
  answer: string;
}

export interface FAQCategory {
  title: string;
  faqs: FAQ[];
}

export interface ApiFaq extends FAQ {
  category: string;
}

/** The admin panel keeps one list; the page shows it by category, in the order the categories first appear. */
export function groupFaqs(list: ApiFaq[]): FAQCategory[] {
  const grouped = new Map<string, FAQ[]>();
  list.forEach(({ category, question, answer }) => {
    grouped.set(category, [...(grouped.get(category) || []), { question, answer }]);
  });
  return [...grouped].map(([title, faqs]) => ({ title, faqs }));
}

/** Shown on the FAQ page unless the admin panel has its own list. */
export const STANDARD_FAQS: FAQCategory[] = [
  {
    title: 'Getting Started',
    faqs: [
      {
        question: 'How does Recycle My Device work?',
        answer: "We're a comparison website that helps you find the best price for your old phone. Simply search for your device, tell us its condition, and we'll show you quotes from multiple trusted UK recyclers. Choose the best offer, complete your order, and send your phone using the free postage label. Once received, you'll get paid directly to your bank account.",
      },
      {
        question: 'Is it free to use Recycle My Device?',
        answer: "Absolutely! Our service is completely free to use. We earn a small commission from our partner recyclers when you complete a sale, but this never affects the price you receive. There are no hidden fees or costs to you.",
      },
      {
        question: 'Which devices can I sell?',
        answer: "We cover iPhones from the iPhone 11 onwards, and Samsung Galaxy S, Z and Note phones from the S20 onwards. The Sell Your Phone page has the full list. If you can't find your device, contact us and we'll try to help.",
      },
      {
        question: "How do I know I'm getting the best price?",
        answer: "We show every partner recycler's price for your exact model, storage and condition on one page, with the highest first. You can choose the highest price or the recycler you like best.",
      },
    ],
  },
  {
    title: 'Device Condition',
    faqs: [
      {
        question: "How do I determine my device's condition?",
        answer: "We have 3 conditions. New: like new, with no signs of use. Working: it works perfectly, with no chips, dents or cracks, and signs of use are fine. Broken: it’s chipped, dented or cracked, or something doesn’t work, but it still turns on. Be honest - if your device doesn't match the condition you selected, the buyer may revise the price or return it.",
      },
      {
        question: 'What if my phone has a cracked screen?',
        answer: "Choose Broken as the condition. You can still sell a phone with a cracked screen, but the price will be lower.",
      },
      {
        question: 'Does my phone need to be working to sell it?',
        answer: "The prices on our site are for phones that turn on. If yours doesn't, contact us before you order and we'll check whether a recycler will take it.",
      },
      {
        question: 'What happens if the buyer disagrees with my condition assessment?',
        answer: "If the buyer inspects your device and finds it's in worse condition than described, they'll offer you a revised price. You can accept the new offer or ask for your device to be returned (you may need to pay return postage). That's why it's important to be honest upfront!",
      },
    ],
  },
  {
    title: 'Selling Process',
    faqs: [
      {
        question: 'What do I need to do before sending my phone?',
        answer: 'Before sending your device, you should: 1) Back up your data, 2) Sign out of all accounts (iCloud, Google, Samsung), 3) Disable Find My iPhone/Android, 4) Remove your SIM and memory cards, 5) Perform a factory reset. This protects your privacy and ensures smooth processing.',
      },
      {
        question: 'How do I send my phone?',
        answer: "After you order, we'll email you a free prepaid label within 24 hours. If you asked for a postage pack, we'll dispatch it the next working day. Pack your phone securely (we recommend bubble wrap), then take it to your nearest Post Office and get a Proof of Postage receipt. Keep the receipt until you've been paid.",
      },
      {
        question: 'Is postage really free?',
        answer: "Yes! Every order includes a free prepaid Royal Mail label or postage pack, sent by Tracked 24 Returns. If you need more than the £150 of cover this comes with, you can use Royal Mail Special Delivery instead. Any additional postage costs will be your responsibility.",
      },
      {
        question: 'How do I track my order?',
        answer: "Go to the Track Order page and enter your order number. It has 6 letters and numbers, and it's in your order email. You'll see which stage your phone is at, and you can tell the recycler when you've sent it.",
      },
      {
        question: 'Can I sell multiple phones at once?',
        answer: "Yes! You can add multiple devices to your order. Each device will need to be assessed and may go to different buyers depending on who offers the best price for each one.",
      },
      {
        question: 'How long does the process take?',
        answer: 'The whole process typically takes 5-7 days: 1-2 days for your device to arrive, 1-2 days for inspection, and 1-3 days for payment to reach your account. Some buyers offer same-day payment!',
      },
    ],
  },
  {
    title: 'Payment',
    faqs: [
      {
        question: 'How do I get paid?',
        answer: "Payment is sent directly to your UK bank account. When you place your order, you'll need to provide your bank details (account name, sort code, and account number). All major UK banks are supported.",
      },
      {
        question: 'How long does payment take?',
        answer: "Most buyers pay within 1-3 working days of receiving and inspecting your device. Some offer same-day payment! The payment speed is shown on each buyer's offer so you know what to expect.",
      },
      {
        question: 'Is my payment guaranteed?',
        answer: "Your payment is guaranteed based on the condition of your device. If it matches your description, you'll receive the quoted price. If there's a discrepancy, the buyer will offer a revised price which you can accept or decline.",
      },
      {
        question: "What if I don't receive payment?",
        answer: "All our partner buyers are vetted and trusted. If you experience any issues with payment, contact us immediately with your order number and we'll help resolve it. That's why we recommend keeping your postage receipt until payment is confirmed.",
      },
    ],
  },
  {
    title: 'Security & Data',
    faqs: [
      {
        question: 'Is my personal data safe?',
        answer: 'Yes. All buyers securely wipe devices before processing, permanently erasing all personal data. However, we strongly recommend doing a factory reset yourself before sending, just to be safe. Your order information is protected and only shared with your chosen buyer.',
      },
      {
        question: 'What happens to my old phone?',
        answer: "Depending on condition, your phone will either be refurbished and resold, recycled for parts, or responsibly disposed of following UK environmental regulations. Nothing goes to landfill - it's all about sustainability!",
      },
      {
        question: 'Are the buyers trustworthy?',
        answer: "Every recycler is a UK company that our team has checked and approved before their prices appear. Only customers who have sold a phone here can leave a review, and our team checks each one before it's published. Those reviews make up the Recycle Score next to each offer.",
      },
      {
        question: 'Is my bank information secure?',
        answer: 'Your bank details are encrypted and transmitted securely. We use industry-standard security measures to protect your information. Bank details are only used to process your payment and are not stored longer than necessary.',
      },
    ],
  },
  {
    title: 'Problems & Returns',
    faqs: [
      {
        question: 'What if I change my mind?',
        answer: "If you haven't sent your device yet, simply don't use the shipping label - there's no obligation. If you've already sent it and the buyer hasn't processed it yet, contact them directly to request its return.",
      },
      {
        question: 'What if my phone gets lost in the post?',
        answer: "Contact us with your tracking number and Proof of Postage receipt, and we'll work with Royal Mail and the buyer to resolve it. Your device will be covered for up to £150, subject to Royal Mail's approval of any compensation claim. Devices valued over £750 sent using our free Tracked 24 Returns service are not eligible for compensation in cases of loss, damage or misdelivery. If you need more cover, please use Royal Mail Special Delivery. Any additional postage costs will be your responsibility.",
      },
      {
        question: 'The buyer offered a lower price than quoted. What can I do?',
        answer: 'If the buyer\'s inspection finds issues not mentioned in your original description, they may offer a revised price. You can accept it, negotiate, or request your device back (return postage may apply). Always be accurate about condition to avoid surprises.',
      },
      {
        question: 'How do I contact customer support?',
        answer: 'You can reach us by email at support@recyclemydevice.co.uk or through our contact form. We aim to respond within 24 hours.',
      },
    ],
  },
];
