
export type ProductSpecification = {
  name: string;
  value: string;
};

export type Product = {
  id: string;
  name: string;
  slug: string;
  sku: string;
  category: string;
  categorySlug: string;
  description: string;
  shortDescription: string;
  featured: boolean;
  image: string;
  specifications: ProductSpecification[];
};

export const categories = [
  { name: "House Wires", slug: "house-wires" },
  { name: "Power Cables", slug: "power-cables" },
  { name: "Flexible Cables", slug: "flexible-cables" },
  { name: "Control Cables", slug: "control-cables" },
  { name: "Industrial Cables", slug: "industrial-cables" },
  { name: "Special Cables", slug: "special-cables" },
];

export const products: Product[] = [
  {
    id: "1",
    name: "FR House Wiring Cable",
    slug: "fr-house-wiring-cable",
    sku: "HW-001",
    category: "House Wires",
    categorySlug: "house-wires",
    description:
      "A flexible house wiring cable designed for residential and commercial electrical installations.",
    shortDescription:
      "Reliable wiring solution for residential and commercial applications.",
    featured: true,
    image: "/products/house-wire.jpg",
    specifications: [
      { name: "Conductor Material", value: "Copper" },
      { name: "Insulation", value: "FR PVC" },
      { name: "Voltage Rating", value: "1100 V" },
      { name: "Conductor Size", value: "1.5 sq. mm" },
      { name: "Colour", value: "Red" },
    ],
  },
  {
    id: "2",
    name: "Industrial Power Cable",
    slug: "industrial-power-cable",
    sku: "PC-001",
    category: "Power Cables",
    categorySlug: "power-cables",
    description:
      "Power cable designed for electrical power distribution applications.",
    shortDescription:
      "Power distribution solution for industrial installations.",
    featured: true,
    image: "/products/power-cable.jpg",
    specifications: [
      { name: "Conductor Material", value: "Aluminium" },
      { name: "Number of Cores", value: "3 Core" },
      { name: "Voltage Rating", value: "1.1 kV" },
      { name: "Insulation", value: "XLPE" },
      { name: "Sheath", value: "PVC" },
    ],
  },
  {
    id: "3",
    name: "Multicore Flexible Cable",
    slug: "multicore-flexible-cable",
    sku: "FC-001",
    category: "Flexible Cables",
    categorySlug: "flexible-cables",
    description:
      "Flexible multicore cable for electrical equipment and suitable installations.",
    shortDescription:
      "Flexible construction for versatile electrical applications.",
    featured: true,
    image: "/products/flexible-cable.jpg",
    specifications: [
      { name: "Conductor", value: "Annealed Copper" },
      { name: "Core Count", value: "4 Core" },
      { name: "Insulation", value: "PVC" },
      { name: "Conductor Size", value: "2.5 sq. mm" },
    ],
  },
  {
    id: "4",
    name: "Industrial Control Cable",
    slug: "industrial-control-cable",
    sku: "CC-001",
    category: "Control Cables",
    categorySlug: "control-cables",
    description:
      "Control cable for industrial control and instrumentation applications.",
    shortDescription:
      "Designed for control and signal transmission applications.",
    featured: false,
    image: "/products/control-cable.jpg",
    specifications: [
      { name: "Conductor Material", value: "Copper" },
      { name: "Core Count", value: "12 Core" },
      { name: "Insulation", value: "PVC" },
      { name: "Armouring", value: "Optional" },
    ],
  },
  {
    id: "5",
    name: "Heavy Duty Industrial Cable",
    slug: "heavy-duty-industrial-cable",
    sku: "IC-001",
    category: "Industrial Cables",
    categorySlug: "industrial-cables",
    description:
      "An industrial cable solution for demanding electrical installations.",
    shortDescription:
      "Cable solution for demanding industrial environments.",
    featured: true,
    image: "/products/industrial-cable.jpg",
    specifications: [
      { name: "Conductor Material", value: "Copper" },
      { name: "Insulation", value: "XLPE" },
      { name: "Voltage Rating", value: "3.3 kV" },
      { name: "Jacket", value: "PVC" },
    ],
  },
  {
    id: "6",
    name: "Special Purpose Cable",
    slug: "special-purpose-cable",
    sku: "SC-001",
    category: "Special Cables",
    categorySlug: "special-cables",
    description:
      "Special purpose cable for applications with specific technical requirements.",
    shortDescription:
      "Customizable cable solutions for specialized applications.",
    featured: false,
    image: "/products/special-cable.jpg",
    specifications: [
      { name: "Conductor Material", value: "Copper" },
      { name: "Insulation", value: "Application Specific" },
      { name: "Core Count", value: "As Required" },
    ],
  },
];
