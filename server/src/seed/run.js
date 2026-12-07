import { seedDemo } from './demo.js';

const summary = await seedDemo();
console.log('Seed complete:', summary);
process.exit(0);
