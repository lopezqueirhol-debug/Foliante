import { By, until, type WebDriver } from 'selenium-webdriver';
import { BASE_URL } from '../config';

export class DashboardPage {
  constructor(private readonly driver: WebDriver) {}

  async open(): Promise<void> {
    await this.driver.get(`${BASE_URL}/dashboard`);
    await this.driver.wait(until.elementLocated(By.css('.stat-grid')), 10000);
  }

  async statValue(title: string): Promise<number> {
    const card = await this.driver.wait(
      until.elementLocated(
        By.xpath(`//article[contains(@class,'stat-card')][.//h3[normalize-space()='${title}']]`)
      ),
      5000
    );
    const text = await card.findElement(By.css('p')).getText();
    return Number(text);
  }

  async hasChart(): Promise<boolean> {
    const canvases = await this.driver.findElements(By.css('canvas'));
    return canvases.length > 0;
  }

  async emptyMessage(): Promise<string | null> {
    const items = await this.driver.findElements(
      By.xpath("//p[contains(., 'Aun no tienes libros terminados.')]")
    );
    return items.length > 0 ? items[0]!.getText() : null;
  }
}
