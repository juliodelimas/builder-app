/**
 * Generate a unique timestamp-based suffix so each test run produces
 * brand-new data without colliding with or overwriting previous records.
 */
function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

function makeTeacher() {
  const id = uid();
  return {
    name: `Teacher ${id}`,
    email: `teacher.${id}@testschool.com`,
    password: 'Test@12345',
  };
}

function makeStudent(index = 1) {
  const id = uid();
  return {
    name: `Student ${id}`,
    studentId: `S-${id.toUpperCase()}`,
    email: `student${index}.${id}@testschool.com`,
    phone: '+1 555 0100',
  };
}

function makeClass() {
  const id = uid();
  // Schedule 2 days from now so it shows in "Upcoming Classes"
  const date = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);
  const pad = (n) => String(n).padStart(2, '0');
  const localDT =
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}`;
  return {
    title: `Class ${id}`,
    subject: `Subject ${id}`,
    description: `Auto-generated test class ${id}`,
    dateTime: localDT,
    duration: '60',
    location: `Room ${id.slice(-3)}`,
  };
}

/**
 * Register a new teacher and land on the Dashboard.
 * Returns the teacher credentials for later login tests.
 */
async function registerTeacher(page, teacher = makeTeacher()) {
  await page.goto('/register');
  await page.getByPlaceholder('Jane Smith').fill(teacher.name);
  await page.getByPlaceholder('you@example.com').fill(teacher.email);
  const pwFields = page.locator('input[type="password"]');
  await pwFields.nth(0).fill(teacher.password);
  await pwFields.nth(1).fill(teacher.password);
  await page.getByRole('button', { name: 'Create Account' }).click();
  await page.waitForURL('**/dashboard');
  return teacher;
}

/**
 * Sign in with an existing account and land on the Dashboard.
 */
async function signIn(page, teacher) {
  await page.goto('/login');
  await page.getByPlaceholder('you@example.com').fill(teacher.email);
  await page.locator('input[type="password"]').fill(teacher.password);
  await page.getByRole('button', { name: 'Sign In' }).click();
  await page.waitForURL('**/dashboard');
}

module.exports = { uid, makeTeacher, makeStudent, makeClass, registerTeacher, signIn };
