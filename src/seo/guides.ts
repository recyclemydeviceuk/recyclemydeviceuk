import type { Faq } from '../components/FaqList';

/** Plain how-to guides. Each one is linked from the phone and location pages where it helps. */

export interface GuideSection {
  heading: string;
  text?: string;
  steps?: string[];
  points?: string[];
}

export interface Guide {
  slug: string;
  title: string;
  /** Browser and search title */
  seoTitle: string;
  description: string;
  intro: string;
  image: string;
  imageAlt: string;
  /** A few lines at the top for people who only want the answer */
  summary?: string[];
  sections: GuideSection[];
  /** Questions people ask about the topic, shown at the end and marked up for search */
  faqs?: Faq[];
  links: { to: string; label: string }[];
}

export const GUIDES_UPDATED = '2026-12-19';

export const guidePath = (slug: string) => `/guides/${slug}`;

// The guides to read before selling, by maker
const FOR_MAKER: Record<string, string[]> = {
  Apple: ['icloud-removal-guide', 'wipe-iphone-before-selling', 'unlock-your-phone', 'check-phone-condition'],
  Samsung: ['wipe-samsung-galaxy-before-selling', 'unlock-your-phone', 'check-phone-condition', 'find-imei-number'],
};
const FOR_ANYONE = ['unlock-your-phone', 'check-phone-condition', 'find-imei-number', 'post-a-phone-safely'];

export const guidesFor = (maker = '') =>
  (FOR_MAKER[maker] || FOR_ANYONE).map((slug) => GUIDES.find((guide) => guide.slug === slug)).filter((guide): guide is Guide => Boolean(guide));

export const GUIDES: Guide[] = [
  {
    slug: 'icloud-removal-guide',
    title: 'iCloud removal guide: take your iPhone off your account',
    seoTitle: 'iCloud Removal Guide: Turn Off Activation Lock Before Selling',
    description:
      'Sign out of iCloud, turn off Find My and remove Activation Lock before you sell an iPhone or iPad. On the phone, without the phone, and what to do if you can’t.',
    intro:
      'Every iPhone and iPad is linked to the Apple Account it was set up with. Until you take it off, Activation Lock stops anyone else from using it, so a recycler can’t test it or pay you for it. With your password it takes about five minutes.',
    image: '/images/guides/icloud-removal.webp',
    imageAlt: 'An iPhone standing upright on a white surface',
    summary: [
      'Back up first, so you keep your photos and messages.',
      'Open Settings, tap your name, then Sign Out. Enter your password and tap Turn Off.',
      'Erase it in Settings, General, Transfer or Reset iPhone, Erase All Content and Settings.',
      'Already erased it or posted it? Remove it from your account at icloud.com/find.',
    ],
    sections: [
      {
        heading: 'Why you need to do it',
        text: 'Find My links the phone to your account. While it’s on, Activation Lock asks for your Apple Account password every time the phone is reset, so nobody else can set it up as theirs. That’s good if it’s stolen, but it also stops a recycler at the first screen. They can’t test or resell a locked iPhone, so your payment is held up until the lock is removed.',
      },
      {
        heading: 'Back up first',
        steps: [
          'Connect to Wi-Fi and plug the phone in to charge.',
          'Open Settings and tap your name at the top.',
          'Tap iCloud, then iCloud Backup, then Back Up Now. Wait until it says the backup is complete.',
        ],
      },
      {
        heading: 'Sign out on the phone',
        steps: [
          'Open Settings and tap your name.',
          'Scroll to the bottom and tap Sign Out.',
          'Enter your Apple Account password and tap Turn Off. This switches off Find My and Activation Lock.',
          'You’ll be asked whether to keep a copy of some data on the phone. It doesn’t matter which you pick, because you’re about to erase it.',
          'Tap Sign Out, then tap Sign Out again to confirm.',
        ],
      },
      {
        heading: 'Erase the phone',
        steps: [
          'Open Settings, then General, then Transfer or Reset iPhone.',
          'Tap Erase All Content and Settings, then Continue.',
          'Enter your passcode. If you skipped signing out, it asks for your Apple Account password here as well.',
          'Wait for the phone to restart. When it shows the Hello screen, it’s ready to sell.',
        ],
      },
      {
        heading: 'Remove it without the phone',
        text: 'If the screen is broken, or the phone is already erased or in the post, you can take it off your account from any web browser. You can also do this in the Find My app on another iPhone, iPad or Mac, under Devices.',
        steps: [
          'Go to icloud.com/find and sign in with your Apple Account.',
          'Choose the phone from the All Devices list.',
          'If it hasn’t been erased yet, choose Erase This Device and follow the steps.',
          'Choose Remove This Device. The phone is now off your account.',
        ],
      },
      {
        heading: 'Check it worked',
        text: 'Switch the phone on. If it shows Hello and lets you choose a language and join Wi-Fi without asking for an Apple Account, it’s clear. If it says iPhone Locked to Owner, Activation Lock is still on and the phone is still on someone’s account.',
      },
      {
        heading: 'If you can’t sign out',
        points: [
          'Forgotten your password? Reset it at iforgot.apple.com, or from Settings on another Apple device you’re signed in to.',
          'Can’t reset it? Apple can remove Activation Lock if you can show the phone is yours. You’ll need the original receipt and the phone’s serial number or IMEI. Start at Apple Support.',
          'Bought it second-hand and it’s locked to the last owner? Ask them to remove it at icloud.com/find. They can do it from anywhere.',
          'Ignore anyone who offers to bypass iCloud for a fee. Only the account owner or Apple can remove it.',
        ],
      },
      {
        heading: 'Selling an Android phone?',
        text: 'Android phones have the same kind of lock, tied to your Google account and, on a Galaxy, your Samsung account. Remove those accounts before you reset the phone, or it will ask for them again. Our Samsung guide shows the exact steps.',
      },
    ],
    faqs: [
      {
        question: 'What is Activation Lock?',
        answer:
          'It’s part of Find My on iPhone, iPad, Mac and Apple Watch. It links the device to your Apple Account, so after a reset only someone with your password can set it up again.',
      },
      {
        question: 'Will signing out of iCloud delete my photos?',
        answer:
          'No. Anything saved in iCloud stays in your account and comes back when you sign in on your new phone. Only what’s stored on the phone itself goes when you erase it, which is why you back up first.',
      },
      {
        question: 'Is turning off Find My enough?',
        answer:
          'It removes Activation Lock, but your photos, messages and accounts are still on the phone. Sign out and erase it too, so your data stays with you and not with the phone.',
      },
      {
        question: 'I’ve already posted my iPhone without removing iCloud. What now?',
        answer:
          'Go to icloud.com/find, choose the phone and select Remove This Device. You don’t need the phone in your hand. If the recycler has already told you it’s locked, let them know you’ve done it.',
      },
      {
        question: 'Does this work for an iPad?',
        answer: 'Yes. The steps are the same, except the reset menu is called Transfer or Reset iPad.',
      },
    ],
    links: [
      { to: '/sell/iphone', label: 'See what your iPhone is worth' },
      { to: '/guides/wipe-samsung-galaxy-before-selling', label: 'Removing accounts from a Samsung' },
    ],
  },
  {
    slug: 'unlock-your-phone',
    title: 'How to unlock your phone to any network',
    seoTitle: 'How to Unlock Your Phone From EE, O2, Vodafone or Three',
    description:
      'Check whether your phone is locked to a network, how to ask your network to unlock it, and why an unlocked phone can be worth more when you sell it.',
    intro:
      'A locked phone only works with SIM cards from one network. Phones sold in the UK since December 2021 have to be unlocked, so yours may be already. If it isn’t, the network it’s locked to can unlock it, usually for free.',
    image: '/images/guides/unlock-phone.webp',
    imageAlt: 'A SIM card, SIM tray and SIM ejector tools laid out next to a phone',
    summary: [
      'On an iPhone, check Settings, General, About, Network Provider Lock.',
      'On any phone, try a SIM from another network. If it works, the phone is unlocked.',
      'If it’s locked, ask the network it’s locked to. Have your IMEI ready by dialling *#06#.',
      'Unlocking doesn’t delete anything, and it can mean a better price.',
    ],
    sections: [
      {
        heading: 'Check if your phone is locked',
        text: 'Ofcom stopped UK networks selling locked phones in December 2021. If you bought yours after that, it’s almost certainly unlocked. For an older phone, check:',
        steps: [
          'On an iPhone, open Settings, then General, then About, and look for Network Provider Lock. “No SIM restrictions” means it’s unlocked.',
          'On an Android phone the setting is in a different place on every make, so the quickest test is a SIM card from another network.',
          'Borrow a SIM from someone on a different network. Switch the phone off, put their SIM in and switch it back on.',
          'If you can make a call or load a web page, it’s unlocked. If it says the SIM isn’t supported, or asks for an unlock code, it’s locked.',
        ],
      },
      {
        heading: 'How to get it unlocked',
        steps: [
          'Find your IMEI number. Dial *#06# and it appears on screen, so write it down.',
          'Contact the network the phone is locked to through its website, app or customer services, and ask for a network unlock. You can usually ask even if you’ve since left that network.',
          'Follow what they tell you. An iPhone is normally unlocked remotely, so once they confirm it’s done you just put in a SIM from another network.',
          'An Android phone may need an unlock code instead. Put in a SIM from another network and type the code when the phone asks for it.',
          'Check it worked with another network’s SIM, the same way as above.',
        ],
      },
      {
        heading: 'Does an unlocked phone sell for more?',
        text: 'It can. A recycler can sell an unlocked phone to anyone, while a locked one has to be unlocked first or sold to someone on the same network. On Recycle My Device each recycler sets its own price for each network. Some pay less for a locked phone and some pay the same, so choose your network on your phone’s page and you’ll see every price for it.',
      },
      {
        heading: 'Locked isn’t the same as blocked',
        text: 'A locked phone works on one network. A blocked phone has been reported lost or stolen, and its IMEI is on a blocklist that all UK networks share, so it won’t work on any of them. Unlocking doesn’t change that, and recyclers can’t buy a blocked phone. If yours was blocked by mistake, for example after you reported it lost and then found it, ask your network to take it off the list.',
      },
      {
        heading: 'Avoid unlocking scams',
        points: [
          'Only ask the network the phone is locked to, or a shop you know and trust.',
          'Don’t pay anyone who offers to unblock a lost or stolen phone, or to get round an iCloud or Google account lock. Those aren’t network locks.',
          'Never give your passcode or Apple Account password to a stranger to get a phone unlocked.',
        ],
      },
    ],
    faqs: [
      {
        question: 'Is it legal to unlock my phone?',
        answer:
          'Yes. Unlocking a phone you own so it works on any network is completely legal in the UK. What’s illegal is changing a phone’s IMEI number, which some people try in order to hide that a phone was stolen.',
      },
      {
        question: 'How much does it cost to unlock a phone?',
        answer:
          'Ask the network the phone is locked to first, because it’s usually free. Some high street shops charge to unlock phones, but you rarely need them.',
      },
      {
        question: 'How long does unlocking take?',
        answer:
          'It depends on the network and the phone. Some unlocks are done the same day and others take a few working days. The network will tell you when it’s finished.',
      },
      {
        question: 'Can I sell my phone if it’s still locked?',
        answer:
          'Yes. Choose the network it’s locked to on your phone’s page and you’ll see what each recycler pays for it. Pick the right one, because the recycler checks the phone when it arrives and may offer a different price if the network doesn’t match.',
      },
      {
        question: 'Will unlocking delete anything on my phone?',
        answer:
          'No. Unlocking only removes the network restriction, so your photos, apps and settings stay where they are. You should still back up and wipe the phone before you sell it.',
      },
    ],
    links: [
      { to: '/sell-your-phone', label: 'See your phone’s price for each network' },
      { to: '/guides/find-imei-number', label: 'How to find your IMEI' },
    ],
  },
  {
    slug: 'wipe-iphone-before-selling',
    title: 'How to wipe your iPhone before you sell it',
    seoTitle: 'How to Wipe an iPhone Before Selling It',
    description:
      'Back up, sign out of your Apple Account, erase your iPhone and check Activation Lock is off. The exact settings to tap, in the right order.',
    intro:
      'Set aside about half an hour and do these in order. The step people miss is signing out, and a recycler can’t buy an iPhone that’s still locked to someone’s account.',
    image: '/images/home/phone-reset.webp',
    imageAlt: 'A freshly reset phone showing the Hello screen',
    sections: [
      {
        heading: 'Save what you want to keep',
        steps: [
          'Connect to Wi-Fi and plug the phone in.',
          'Open Settings, tap your name, then iCloud, then iCloud Backup.',
          'Tap Back Up Now and wait for it to finish. If you don’t have enough iCloud space, back up to a Mac or PC with a cable instead.',
          'If you use an Apple Watch, unpair it in the Watch app first. That backs the watch up too.',
        ],
      },
      {
        heading: 'Sign out and erase',
        steps: [
          'Open Settings, tap your name, scroll down and tap Sign Out. Enter your password when asked. This turns off Find My.',
          'Go to Settings, General, Transfer or Reset iPhone.',
          'Tap Erase All Content and Settings and follow the prompts.',
          'If you have an eSIM and you’re moving to a new phone, transfer it before you choose to delete it.',
        ],
      },
      {
        heading: 'Check it worked',
        text: 'The phone should restart to the Hello screen. Go as far as choosing a language and joining Wi-Fi. If it asks for an Apple Account that was used on it before, Activation Lock is still on and you need to sign out properly.',
      },
      {
        heading: 'Already erased it, or the screen is broken?',
        text: 'Sign in at icloud.com/find on any browser, choose the phone, erase it if you haven’t already, then choose Remove This Device. That takes it off your account without needing the phone in your hand.',
      },
      {
        heading: 'Before it goes in the box',
        points: ['Take out the SIM card, if it has one.', 'Keep your case, charger and cable. You don’t need to send them.', 'Switch the phone off.'],
      },
    ],
    links: [
      { to: '/sell/iphone', label: 'See what your iPhone is worth' },
      { to: '/guides/post-a-phone-safely', label: 'How to post it safely' },
    ],
  },
  {
    slug: 'wipe-samsung-galaxy-before-selling',
    title: 'How to wipe your Samsung Galaxy before you sell it',
    seoTitle: 'How to Wipe a Samsung Phone Before Selling It',
    description:
      'Back up your Galaxy, remove your Google and Samsung accounts, then factory reset it. The right order matters, and here’s why.',
    intro:
      'Remove your accounts before you reset. Android locks a phone to the last Google account if you reset it the wrong way round, and then nobody else can use it.',
    image: '/images/home/phone-repair.webp',
    imageAlt: 'Technician repairing an opened phone',
    sections: [
      {
        heading: 'Save what you want to keep',
        steps: [
          'Open Settings, then Accounts and backup.',
          'Back up to Samsung Cloud, Google Drive or both. Check your photos have finished uploading.',
          'Move anything you need out of Secure Folder. A reset deletes it for good.',
          'Moving to another Galaxy? Smart Switch copies everything across directly.',
        ],
      },
      {
        heading: 'Remove your accounts',
        steps: [
          'Go to Settings, Accounts and backup, Manage accounts.',
          'Tap your Google account, then Remove account. Repeat for any others.',
          'Do the same for your Samsung account.',
        ],
      },
      {
        heading: 'Reset the phone',
        steps: [
          'Go to Settings, General management, Reset.',
          'Tap Factory data reset, scroll down and tap Reset.',
          'Enter your PIN if asked, then confirm. The phone restarts when it’s done.',
        ],
      },
      {
        heading: 'Check it worked',
        text: 'You should see the Welcome screen. If it asks you to verify a Google account that was on the phone before, sign in with it, remove the account in Settings and reset again.',
      },
      {
        heading: 'Before it goes in the box',
        points: ['Take out the SIM and any microSD card. They can’t be returned.', 'Leave the S Pen in its slot if you have an Ultra or a Note.', 'Switch the phone off.'],
      },
    ],
    links: [
      { to: '/sell/samsung-galaxy', label: 'See what your Galaxy is worth' },
      { to: '/guides/post-a-phone-safely', label: 'How to post it safely' },
    ],
  },
  {
    slug: 'check-phone-condition',
    title: 'What condition is your phone in?',
    seoTitle: 'Phone Condition Guide: New, Good, Poor or Broken?',
    description:
      'What recyclers mean by New, Good, Poor and Broken, plus a five-minute check to pick the right one and avoid a lower offer later.',
    intro:
      'Getting this right is the best way to be paid the price you were quoted. Clean the phone, take the case and screen protector off, and look at it under a bright light.',
    image: '/images/home/postage-label.webp',
    imageAlt: 'Laptop and phone on a tidy white desk',
    sections: [
      {
        heading: 'The four conditions',
        points: [
          'New: like new, with no signs of use. If you can find a mark, it isn’t this one.',
          'Good: minor scratches and fully working. Most phones that have lived in a case are Good.',
          'Poor: visible wear, but everything still works. Think scuffed corners and scratches you can feel.',
          'Broken: cracked or damaged, such as a smashed screen or back, but it still turns on.',
        ],
      },
      {
        heading: 'A five-minute check',
        steps: [
          'Turn the screen off and tilt it under a light to find scratches.',
          'Turn it on with a plain white picture and look for lines, dark spots or ghost images.',
          'Run your finger around the frame and the camera glass.',
          'Try every button, both cameras, the speaker, the microphone and charging.',
          'Test Face ID or the fingerprint reader.',
          'On an iPhone, open Settings, Battery, then Battery Health to see how worn the battery is.',
        ],
      },
      {
        heading: 'Not sure between two?',
        text: 'Choose the lower one. If the phone arrives in worse condition than you said, the recycler can offer less. You’re free to say no and ask for it back, but you’ll have lost time and may have to pay the return postage.',
      },
    ],
    links: [
      { to: '/sell-your-phone', label: 'Compare prices for your phone' },
      { to: '/guides/find-imei-number', label: 'How to find your IMEI number' },
    ],
  },
  {
    slug: 'find-imei-number',
    title: 'How to find your phone’s IMEI number',
    seoTitle: 'How to Find Your IMEI Number (iPhone and Android)',
    description:
      'Dial *#06# to see your IMEI in seconds, or find it in Settings. What the 15-digit number is for and why buyers check it before they pay.',
    intro:
      'Dial *#06# on the keypad. You don’t need to press call. A 15-digit number appears, and that’s your IMEI. Phones with two SIMs show two.',
    image: '/images/home/phone-reset.webp',
    imageAlt: 'A freshly reset phone showing the Hello screen',
    sections: [
      {
        heading: 'Other ways to find it',
        points: [
          'iPhone: Settings, General, About, then scroll down to IMEI.',
          'Samsung Galaxy: Settings, About phone.',
          'Phone won’t turn on: check the original box, your network’s paperwork or, on many iPhones, the SIM tray.',
          'Lost the phone too: Apple and Google both list your devices and their IMEI numbers when you sign in to your account on the web.',
        ],
      },
      {
        heading: 'Why buyers check it',
        text: 'Every phone has its own IMEI. When a phone is reported lost or stolen, UK networks block that number so it can’t make calls. Recyclers look it up before they pay, and they can’t buy a phone that’s been blocked.',
      },
      {
        heading: 'What if mine comes up as blocked?',
        text: 'It can happen to a phone you own, usually because it was reported lost and then found again, or because money is still owed on a contract. Speak to the network that blocked it. They’re the only ones who can lift it.',
      },
      {
        heading: 'Write it down before you post',
        text: 'Keep a note of the IMEI with your proof of postage. If anything goes missing in the post, it proves exactly which phone you sent.',
      },
    ],
    links: [
      { to: '/sell-your-phone', label: 'Compare prices for your phone' },
      { to: '/guides/post-a-phone-safely', label: 'How to post it safely' },
    ],
  },
  {
    slug: 'post-a-phone-safely',
    title: 'How to post a phone safely',
    seoTitle: 'How to Post a Phone Safely in the UK',
    description:
      'Pack your phone so it arrives in the condition it left in. What box to use, the rules on batteries, and the receipt you should keep.',
    intro:
      'A phone that arrives with a new crack is worth less than the one you sent. Five minutes of careful packing sorts that out.',
    image: '/images/home/postage-pack.webp',
    imageAlt: 'Someone packing a small cardboard box at a table',
    sections: [
      {
        heading: 'Pack it',
        steps: [
          'Wipe the phone, take out the SIM and switch it off.',
          'Wrap it in two or three layers of bubble wrap and tape it closed.',
          'Put it in a small, rigid box. Padded envelopes bend, so avoid them.',
          'Fill the gaps with paper until nothing moves when you shake it.',
          'Tape every opening and stick the label flat on the biggest side. Cover up any old labels.',
        ],
      },
      {
        heading: 'Mind the battery',
        text: 'Royal Mail accepts phones with the battery fitted inside. Don’t post a loose battery, and don’t post a phone with a swollen, leaking or damaged battery. Take that to a household recycling centre and tell the staff what’s wrong with it.',
      },
      {
        heading: 'Hand it over and keep the receipt',
        text: 'Take it to a Post Office counter or another Royal Mail drop-off point and ask for proof of postage. Take a photo of the receipt and the tracking number, and keep both until you’ve been paid.',
      },
      {
        heading: 'Take two photos first',
        text: 'One of the front with the screen on, one of the back. If the recycler disagrees about the condition, you’ll have something to show them.',
      },
    ],
    links: [
      { to: '/sell-my-phone', label: 'Find your nearest Post Office branch' },
      { to: '/faqs', label: 'What if it gets lost in the post?' },
    ],
  },
  {
    slug: 'sell-or-recycle-old-phone',
    title: 'Should you sell your old phone or recycle it?',
    seoTitle: 'Sell or Recycle an Old Phone? How to Decide',
    description:
      'Most phones from the last few years are worth selling, even with a cracked screen. How to check, and where to recycle one that has no value left.',
    intro:
      'If it turns on, get a price before you do anything else. Even broken phones sell, because the parts inside are worth reusing.',
    image: '/images/home/forest.webp',
    imageAlt: 'Path winding through a green woodland',
    sections: [
      {
        heading: 'Sell it if',
        points: [
          'You can find the model in our list. That means at least one recycler may make an offer.',
          'It works but looks tired. Wear lowers the price, it doesn’t remove it.',
          'The screen is cracked but the phone still turns on. Choose Broken as the condition.',
        ],
      },
      {
        heading: 'Recycle it if',
        points: [
          'Nobody makes an offer for the model.',
          'It’s locked to an account you can’t get into.',
          'The battery is swollen or damaged. Don’t post it or put it in a bin.',
        ],
      },
      {
        heading: 'Where to recycle it',
        points: [
          'Household recycling centres take phones with other small electricals.',
          'Shops that sell electricals have to help you get rid of your old one for free when you buy a like-for-like replacement.',
          'Many charities accept old phones and raise money from them.',
        ],
      },
      {
        heading: 'Never put it in the bin',
        text: 'Phone batteries can catch fire when they’re crushed in a bin lorry, and the gold, copper and cobalt inside are lost. Wipe the phone first, whichever way it goes.',
      },
      {
        heading: 'Don’t leave it in a drawer',
        text: 'Phones usually lose value as newer models come out, so the best time to sell a spare one is now.',
      },
    ],
    links: [
      { to: '/sell-your-phone', label: 'Check what yours is worth' },
      { to: '/sell-my-phone', label: 'Find a recycling centre near you' },
    ],
  },
];
