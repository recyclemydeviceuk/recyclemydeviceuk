export interface Phone {
  _id: string;
  name: string;
  brand?: { _id: string; name: string } | null;
  image?: string;
  storageOptions?: string[];
  conditionOptions?: string[];
}

export const priceKey = (storage: string, condition: string) => `${storage}|${condition}`;
