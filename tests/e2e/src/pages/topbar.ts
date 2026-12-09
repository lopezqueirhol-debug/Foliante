import { By, until, type WebDriver } from 'selenium-webdriver';
import { Select } from 'selenium-webdriver/lib/select';

export class Topbar {
  constructor(private readonly driver: WebDriver) {}

  async goTo(linkText: 'Inicio' | 'Libros'): Promise<void> {
    await this.driver.findElement(By.linkText(linkText)).click();
  }

  async logout(): Promise<void> {
    await this.driver.findElement(By.xpath("//button[normalize-space()='Salir']")).click();
    await this.driver.wait(until.urlContains('/login'), 5000);
  }

  private async themeSelect(): Promise<Select> {
    const element = await this.driver.findElement(By.xpath("//label[contains(.,'Tema')]//select"));
    return new Select(element);
  }

  async themeValue(): Promise<string> {
    const select = await this.themeSelect();
    const option = await select.getFirstSelectedOption();
    if (!option) {
      throw new Error('No hay una opcion de tema seleccionada.');
    }
    const value = await option.getAttribute('value');
    return value ?? '';
  }

  async selectTheme(value: 'system' | 'light' | 'dark'): Promise<void> {
    const select = await this.themeSelect();
    await select.selectByValue(value);
  }
}
