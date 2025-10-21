// testSetup.js
import { createAuthContext } from './browserManager.js';


export async function setupTestEnvironment() {
  const context = await createAuthContext();
  const page = await context.newPage();
  return { page, context }; // Return context so it can be closed after the test
}
