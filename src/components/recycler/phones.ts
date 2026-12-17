export interface Phone {
  _id: string;
  name: string;
  brand?: { _id: string; name: string } | null;
  image?: string;
  storageOptions?: string[];
  conditionOptions?: string[];
  networkOptions?: string[];
}

export const networksOf = (phone: Phone) => (phone.networkOptions?.length ? phone.networkOptions : ['Unlocked']);

export const priceKey = (storage: string, network: string, condition: string) => `${storage}|${network}|${condition}`;
