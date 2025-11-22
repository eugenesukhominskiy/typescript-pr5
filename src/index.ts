/**
 * Практична робота №5
 * Розробка базових компонентів інтернет-магазину з використанням Generic типів у TypeScript
 */

// ============================================================================
// Крок 1: Створення типів товарів
// ============================================================================

/**
 * Базовий тип для товару
 */
type BaseProduct = {
  id: number;
  name: string;
  price: number;
  description?: string;
  inStock: boolean;
};

/**
 * Тип для електроніки
 */
type Electronics = BaseProduct & {
  category: 'electronics';
  brand: string;
  warranty: number; // гарантія в місяцях
  powerConsumption?: number; // споживання енергії в ватах
};

/**
 * Тип для одягу
 */
type Clothing = BaseProduct & {
  category: 'clothing';
  size: string; // 'S', 'M', 'L', 'XL', etc.
  color: string;
  material: string;
  gender: 'male' | 'female' | 'unisex';
};

/**
 * Тип для книг
 */
type Book = BaseProduct & {
  category: 'books';
  author: string;
  isbn: string;
  pages: number;
  language: string;
};

// Об'єднаний тип для всіх товарів
type Product = Electronics | Clothing | Book;

// ============================================================================
// Крок 2: Створення функцій для пошуку товарів
// ============================================================================

/**
 * Знаходить товар за ID у масиві товарів
 * @param products - масив товарів типу T
 * @param id - ID товару для пошуку
 * @returns знайдений товар або undefined, якщо не знайдено
 */
const findProduct = <T extends BaseProduct>(
  products: T[],
  id: number
): T | undefined => {
  // Перевірка вхідних даних
  if (!Array.isArray(products)) {
    throw new Error('Параметр products повинен бути масивом');
  }
  if (typeof id !== 'number' || id <= 0) {
    throw new Error('ID повинен бути додатнім числом');
  }

  return products.find((product) => product.id === id);
};

/**
 * Фільтрує товари за максимальною ціною
 * @param products - масив товарів типу T
 * @param maxPrice - максимальна ціна
 * @returns масив товарів, ціна яких не перевищує maxPrice
 */
const filterByPrice = <T extends BaseProduct>(
  products: T[],
  maxPrice: number
): T[] => {
  // Перевірка вхідних даних
  if (!Array.isArray(products)) {
    throw new Error('Параметр products повинен бути масивом');
  }
  if (typeof maxPrice !== 'number' || maxPrice < 0) {
    throw new Error('maxPrice повинен бути невід\'ємним числом');
  }

  return products.filter((product) => product.price <= maxPrice);
};

/**
 * Фільтрує товари за мінімальною ціною
 * @param products - масив товарів типу T
 * @param minPrice - мінімальна ціна
 * @returns масив товарів, ціна яких не менше minPrice
 */
const filterByMinPrice = <T extends BaseProduct>(
  products: T[],
  minPrice: number
): T[] => {
  if (!Array.isArray(products)) {
    throw new Error('Параметр products повинен бути масивом');
  }
  if (typeof minPrice !== 'number' || minPrice < 0) {
    throw new Error('minPrice повинен бути невід\'ємним числом');
  }

  return products.filter((product) => product.price >= minPrice);
};

/**
 * Фільтрує товари за діапазоном цін
 * @param products - масив товарів типу T
 * @param minPrice - мінімальна ціна
 * @param maxPrice - максимальна ціна
 * @returns масив товарів у вказаному діапазоні цін
 */
const filterByPriceRange = <T extends BaseProduct>(
  products: T[],
  minPrice: number,
  maxPrice: number
): T[] => {
  if (!Array.isArray(products)) {
    throw new Error('Параметр products повинен бути масивом');
  }
  if (typeof minPrice !== 'number' || minPrice < 0) {
    throw new Error('minPrice повинен бути невід\'ємним числом');
  }
  if (typeof maxPrice !== 'number' || maxPrice < 0) {
    throw new Error('maxPrice повинен бути невід\'ємним числом');
  }
  if (minPrice > maxPrice) {
    throw new Error('minPrice не може бути більше maxPrice');
  }

  return products.filter(
    (product) => product.price >= minPrice && product.price <= maxPrice
  );
};

// ============================================================================
// Крок 3: Створення кошика
// ============================================================================

/**
 * Тип для елемента кошика
 */
type CartItem<T extends BaseProduct> = {
  product: T;
  quantity: number;
};

/**
 * Додає товар в кошик
 * Якщо товар вже є в кошику, збільшує кількість
 * @param cart - поточний кошик
 * @param product - товар для додавання
 * @param quantity - кількість товару
 * @returns новий кошик з доданим товаром
 */
const addToCart = <T extends BaseProduct>(
  cart: CartItem<T>[],
  product: T,
  quantity: number
): CartItem<T>[] => {
  // Перевірка вхідних даних
  if (!Array.isArray(cart)) {
    throw new Error('Параметр cart повинен бути масивом');
  }
  if (!product || typeof product !== 'object') {
    throw new Error('Параметр product повинен бути об\'єктом');
  }
  if (typeof quantity !== 'number' || quantity <= 0) {
    throw new Error('Кількість повинна бути додатнім числом');
  }
  if (!product.inStock) {
    throw new Error(`Товар "${product.name}" відсутній на складі`);
  }

  // Створюємо копію кошика
  const newCart: CartItem<T>[] = [...cart];

  // Перевіряємо, чи товар вже є в кошику
  const existingItemIndex = newCart.findIndex(
    (item) => item.product.id === product.id
  );

  if (existingItemIndex !== -1) {
    // Якщо товар вже є, збільшуємо кількість
    newCart[existingItemIndex] = {
      ...newCart[existingItemIndex],
      quantity: newCart[existingItemIndex].quantity + quantity,
    };
  } else {
    // Якщо товару немає, додаємо новий елемент
    newCart.push({ product, quantity });
  }

  return newCart;
};

/**
 * Видаляє товар з кошика
 * @param cart - поточний кошик
 * @param productId - ID товару для видалення
 * @returns новий кошик без видаленого товару
 */
const removeFromCart = <T extends BaseProduct>(
  cart: CartItem<T>[],
  productId: number
): CartItem<T>[] => {
  if (!Array.isArray(cart)) {
    throw new Error('Параметр cart повинен бути масивом');
  }
  if (typeof productId !== 'number' || productId <= 0) {
    throw new Error('ID повинен бути додатнім числом');
  }

  return cart.filter((item) => item.product.id !== productId);
};

/**
 * Оновлює кількість товару в кошику
 * @param cart - поточний кошик
 * @param productId - ID товару
 * @param quantity - нова кількість
 * @returns новий кошик з оновленою кількістю
 */
const updateCartQuantity = <T extends BaseProduct>(
  cart: CartItem<T>[],
  productId: number,
  quantity: number
): CartItem<T>[] => {
  if (!Array.isArray(cart)) {
    throw new Error('Параметр cart повинен бути масивом');
  }
  if (typeof productId !== 'number' || productId <= 0) {
    throw new Error('ID повинен бути додатнім числом');
  }
  if (typeof quantity !== 'number' || quantity <= 0) {
    throw new Error('Кількість повинна бути додатнім числом');
  }

  return cart.map((item) =>
    item.product.id === productId ? { ...item, quantity } : item
  );
};

/**
 * Підраховує загальну вартість кошика
 * @param cart - кошик з товарами
 * @returns загальна вартість усіх товарів у кошику
 */
const calculateTotal = <T extends BaseProduct>(
  cart: CartItem<T>[]
): number => {
  // Перевірка вхідних даних
  if (!Array.isArray(cart)) {
    throw new Error('Параметр cart повинен бути масивом');
  }

  return cart.reduce(
    (total, item) => total + item.product.price * item.quantity,
    0
  );
};

/**
 * Підраховує загальну кількість товарів у кошику
 * @param cart - кошик з товарами
 * @returns загальна кількість товарів
 */
const getTotalQuantity = <T extends BaseProduct>(
  cart: CartItem<T>[]
): number => {
  if (!Array.isArray(cart)) {
    throw new Error('Параметр cart повинен бути масивом');
  }

  return cart.reduce((total, item) => total + item.quantity, 0);
};

/**
 * Очищає кошик
 * @returns порожній кошик
 */
const clearCart = <T extends BaseProduct>(): CartItem<T>[] => {
  return [];
};

// ============================================================================
// Крок 4: Використання функцій
// ============================================================================

// Створення тестових даних для електроніки
const electronics: Electronics[] = [
  {
    id: 1,
    name: 'Смартфон Samsung Galaxy S23',
    price: 25000,
    description: 'Флагманський смартфон з потужним процесором',
    inStock: true,
    category: 'electronics',
    brand: 'Samsung',
    warranty: 24,
    powerConsumption: 5,
  },
  {
    id: 2,
    name: 'Ноутбук MacBook Pro',
    price: 75000,
    description: 'Професійний ноутбук для роботи та творчості',
    inStock: true,
    category: 'electronics',
    brand: 'Apple',
    warranty: 12,
    powerConsumption: 60,
  },
  {
    id: 3,
    name: 'Навушники AirPods Pro',
    price: 8500,
    description: 'Бездротові навушники з шумоподавленням',
    inStock: true,
    category: 'electronics',
    brand: 'Apple',
    warranty: 12,
  },
];

// Створення тестових даних для одягу
const clothing: Clothing[] = [
  {
    id: 4,
    name: 'Футболка базова',
    price: 450,
    description: 'Класична базова футболка з бавовни',
    inStock: true,
    category: 'clothing',
    size: 'M',
    color: 'Білий',
    material: '100% бавовна',
    gender: 'unisex',
  },
  {
    id: 5,
    name: 'Джинси класичні',
    price: 1200,
    description: 'Класичні джинси прямого крою',
    inStock: true,
    category: 'clothing',
    size: 'L',
    color: 'Синій',
    material: '98% бавовна, 2% еластан',
    gender: 'male',
  },
  {
    id: 6,
    name: 'Плаття літнє',
    price: 850,
    description: 'Легке літнє плаття з натуральної тканини',
    inStock: true,
    category: 'clothing',
    size: 'S',
    color: 'Рожевий',
    material: 'Льон',
    gender: 'female',
  },
];

// Створення тестових даних для книг
const books: Book[] = [
  {
    id: 7,
    name: 'TypeScript Handbook',
    price: 350,
    description: 'Повний посібник з TypeScript',
    inStock: true,
    category: 'books',
    author: 'Microsoft',
    isbn: '978-0-123456-78-9',
    pages: 450,
    language: 'Українська',
  },
  {
    id: 8,
    name: 'Чистий код',
    price: 420,
    description: 'Посібник з написання чистого коду',
    inStock: true,
    category: 'books',
    author: 'Роберт Мартін',
    isbn: '978-0-987654-32-1',
    pages: 380,
    language: 'Українська',
  },
  {
    id: 9,
    name: 'Алгоритми та структури даних',
    price: 550,
    description: 'Фундаментальний посібник з алгоритмів',
    inStock: false,
    category: 'books',
    author: 'Томас Кормен',
    isbn: '978-0-112233-44-5',
    pages: 1200,
    language: 'Українська',
  },
];

// ============================================================================
// Демонстрація роботи функцій
// ============================================================================

console.log('='.repeat(80));
console.log('ДЕМОНСТРАЦІЯ РОБОТИ ФУНКЦІЙ ІНТЕРНЕТ-МАГАЗИНУ');
console.log('='.repeat(80));
console.log();

// Тестування функції пошуку товару
console.log('--- Тестування функції findProduct ---');
const foundPhone = findProduct(electronics, 1);
console.log('Знайдений товар (ID=1):', foundPhone);
console.log();

const foundBook = findProduct(books, 7);
console.log('Знайдена книга (ID=7):', foundBook);
console.log();

const notFound = findProduct(clothing, 999);
console.log('Пошук неіснуючого товару (ID=999):', notFound);
console.log();

// Тестування функції фільтрації за ціною
console.log('--- Тестування функції filterByPrice ---');
const cheapElectronics = filterByPrice(electronics, 10000);
console.log('Електроніка до 10000 грн:', cheapElectronics);
console.log();

const affordableClothing = filterByPrice(clothing, 500);
console.log('Одяг до 500 грн:', affordableClothing);
console.log();

// Тестування функції фільтрації за діапазоном цін
console.log('--- Тестування функції filterByPriceRange ---');
const midRangeBooks = filterByPriceRange(books, 400, 500);
console.log('Книги від 400 до 500 грн:', midRangeBooks);
console.log();

// Тестування роботи з кошиком
console.log('--- Тестування роботи з кошиком ---');

// Створення порожнього кошика
let cart: CartItem<Product>[] = [];

// Додавання товарів різних типів
console.log('Додаємо товари в кошик...');
if (foundPhone) {
  cart = addToCart(cart, foundPhone, 1);
  console.log(`Додано: ${foundPhone.name} (кількість: 1)`);
}

if (foundBook) {
  cart = addToCart(cart, foundBook, 2);
  console.log(`Додано: ${foundBook.name} (кількість: 2)`);
}

const foundShirt = findProduct(clothing, 4);
if (foundShirt) {
  cart = addToCart(cart, foundShirt, 3);
  console.log(`Додано: ${foundShirt.name} (кількість: 3)`);
}

console.log();

// Показ вмісту кошика
console.log('Вміст кошика:');
cart.forEach((item, index) => {
  console.log(
    `${index + 1}. ${item.product.name} - ${item.product.price} грн x ${item.quantity} = ${item.product.price * item.quantity} грн`
  );
});
console.log();

// Підрахунок загальної вартості
const total = calculateTotal(cart);
console.log(`Загальна вартість кошика: ${total} грн`);
console.log();

// Підрахунок загальної кількості товарів
const totalQuantity = getTotalQuantity(cart);
console.log(`Загальна кількість товарів: ${totalQuantity} шт.`);
console.log();

// Оновлення кількості товару
console.log('--- Оновлення кількості товару ---');
if (foundBook) {
  cart = updateCartQuantity(cart, foundBook.id, 5);
  console.log(`Оновлено кількість "${foundBook.name}" до 5`);
  console.log(`Нова загальна вартість: ${calculateTotal(cart)} грн`);
}
console.log();

// Додавання того ж товару (має збільшити кількість)
console.log('--- Додавання вже існуючого товару ---');
if (foundPhone) {
  cart = addToCart(cart, foundPhone, 1);
  console.log(`Додано ще один "${foundPhone.name}"`);
  console.log(`Нова загальна вартість: ${calculateTotal(cart)} грн`);
}
console.log();

// Видалення товару з кошика
console.log('--- Видалення товару з кошика ---');
if (foundShirt) {
  cart = removeFromCart(cart, foundShirt.id);
  console.log(`Видалено: ${foundShirt.name}`);
  console.log(`Нова загальна вартість: ${calculateTotal(cart)} грн`);
}
console.log();

// Демонстрація типобезпеки
console.log('--- Демонстрація типобезпеки ---');
console.log('Всі функції типобезпечні та працюють з різними типами товарів:');
console.log('- Electronics:', electronics.length, 'товарів');
console.log('- Clothing:', clothing.length, 'товарів');
console.log('- Books:', books.length, 'товарів');
console.log();

// Демонстрація обробки помилок
console.log('--- Демонстрація обробки помилок ---');
try {
  const unavailableBook = findProduct(books, 9);
  if (unavailableBook && !unavailableBook.inStock) {
    console.log(`Спроба додати товар "${unavailableBook.name}" (не в наявності):`);
    addToCart(cart, unavailableBook, 1);
  }
} catch (error) {
  console.log('Помилка (очікувана):', (error as Error).message);
}
console.log();

console.log('='.repeat(80));
console.log('ДЕМОНСТРАЦІЯ ЗАВЕРШЕНА');
console.log('='.repeat(80));

