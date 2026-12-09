import { By, until, type WebDriver } from 'selenium-webdriver';
import { BASE_URL } from '../config';

export class LoginPage {
  constructor(private readonly driver: WebDriver) {}

  async open(): Promise<void> {
    await this.driver.get(`${BASE_URL}/login`);
    await this.driver.wait(until.elementLocated(By.name('email')), 10000);
  }

  async login(email: string, password: string): Promise<void> {
    const emailInput = await this.driver.findElement(By.name('email'));
    await emailInput.clear();
    await emailInput.sendKeys(email);

    const passwordInput = await this.driver.findElement(By.name('password'));
    await passwordInput.clear();
    await passwordInput.sendKeys(password);

    await this.driver.findElement(By.xpath("//button[normalize-space()='Entrar']")).click();
  }

  async errorText(): Promise<string> {
    const alert = await this.driver.wait(until.elementLocated(By.css("[role='alert']")), 5000);
    return alert.getText();
  }

  async statusText(): Promise<string> {
    const status = await this.driver.wait(until.elementLocated(By.css("[role='status']")), 5000);
    return status.getText();
  }
}
