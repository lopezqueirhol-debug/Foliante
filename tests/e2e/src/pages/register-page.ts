import { By, until, type WebDriver } from 'selenium-webdriver';
import { BASE_URL } from '../config';

export class RegisterPage {
  constructor(private readonly driver: WebDriver) {}

  async open(): Promise<void> {
    await this.driver.get(`${BASE_URL}/register`);
    await this.driver.wait(until.elementLocated(By.name('email')), 10000);
  }

  async register(email: string, password: string): Promise<void> {
    await this.driver.findElement(By.name('email')).sendKeys(email);
    await this.driver.findElement(By.name('password')).sendKeys(password);
    await this.driver.findElement(By.xpath("//button[normalize-space()='Registrarme']")).click();
  }

  async errorText(): Promise<string> {
    const alert = await this.driver.wait(until.elementLocated(By.css("[role='alert']")), 5000);
    return alert.getText();
  }
}
