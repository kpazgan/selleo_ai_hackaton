export const DEFAULT_CATEGORIES = [
  { id: 'starters', name: 'Starters', sortOrder: 10 },
  { id: 'soups', name: 'Soups', sortOrder: 20 },
  { id: 'salads', name: 'Salads', sortOrder: 30 },
  { id: 'mains', name: 'Main Courses', sortOrder: 40 },
  { id: 'pizza', name: 'Pizza', sortOrder: 50 },
  { id: 'pasta', name: 'Pasta', sortOrder: 60 },
  { id: 'desserts', name: 'Desserts', sortOrder: 70 },
  { id: 'drinks', name: 'Drinks', sortOrder: 80 },
] as const

export const DEFAULT_ALLERGENS = [
  { id: 'gluten', name: 'Gluten', icon: 'wheat' },
  { id: 'milk', name: 'Milk', icon: 'droplet' },
  { id: 'eggs', name: 'Eggs', icon: 'egg' },
  { id: 'fish', name: 'Fish', icon: 'fish' },
  { id: 'shellfish', name: 'Shellfish', icon: 'shell' },
  { id: 'soy', name: 'Soy', icon: 'bean' },
  { id: 'nuts', name: 'Tree Nuts', icon: 'nut' },
  { id: 'peanuts', name: 'Peanuts', icon: 'nut' },
  { id: 'sesame', name: 'Sesame', icon: 'seed' },
] as const

export const DEFAULT_DIETARY_TAGS = [
  { id: 'vegan', name: 'Vegan', icon: 'leaf' },
  { id: 'vegetarian', name: 'Vegetarian', icon: 'leaf' },
  { id: 'gluten-free', name: 'Gluten-Free', icon: 'sparkles' },
  { id: 'dairy-free', name: 'Dairy-Free', icon: 'sparkles' },
  { id: 'halal', name: 'Halal', icon: 'check' },
  { id: 'kosher', name: 'Kosher', icon: 'check' },
  { id: 'spicy', name: 'Spicy', icon: 'flame' },
] as const
