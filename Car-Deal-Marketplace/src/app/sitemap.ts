import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://cardealmarketplace.com";

  return [
    {
      url: baseUrl,
    },
    {
      url: `${baseUrl}/SellMyCar`,
    },
    {
      url: `${baseUrl}/AllCars`,
    },
    {
      url: `${baseUrl}/UsedCar`,
    },
    {
      url: `${baseUrl}/NewCar`,
    },
    {
      url: `${baseUrl}/LeaseDeals`,
    },
    {
      url: `${baseUrl}/Shipping`,
    },
    {
      url: `${baseUrl}/contact-us`,
    },
    {
      url: `${baseUrl}/AboutUs`,
    },
    {
      url: `${baseUrl}/terms-and-condition`,
    },
    {
      url: `${baseUrl}/privacy-policy`,
    },
  ];
}