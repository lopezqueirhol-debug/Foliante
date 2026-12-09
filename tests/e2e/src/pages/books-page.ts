import { By, Key, until, type WebDriver, type WebElement } from 'selenium-webdriver';
import { Select } from 'selenium-webdriver/lib/select';
import { BASE_URL } from '../config';

type StatusValue = 'terminado' | 'pendiente' | '';

export class BooksPage {
  constructor(private readonly driver: WebDriver) {}

  async open(): Promise<void> {
    await this.driver.get(`${BASE_URL}/books`);
    await this.driver.wait(until.elementLocated(By.css('h1')), 10000);
  }

  async createBook(title: string, isbn: string): Promise<void> {
    await this.driver.findElement(By.xpath("//button[normalize-space()='Nuevo libro']")).click();

    const dialog = await this.driver.wait(until.elementLocated(By.css("[role='dialog']")), 5000);

    await dialog.findElement(By.xpath(".//label[contains(., 'Titulo')]//input")).sendKeys(title);
    await dialog.findElement(By.xpath(".//label[contains(., 'ISBN')]//input")).sendKeys(isbn);
    await dialog.findElement(By.xpath(".//button[normalize-space()='Guardar']")).click();

    await this.driver.wait(until.stalenessOf(dialog), 5000);
    await this.driver.wait(until.elementLocated(By.xpath(`//li[contains(., '${title}')]`)), 5000);
  }

  async openCreateModal(): Promise<WebElement> {
    await this.driver.findElement(By.xpath("//button[normalize-space()='Nuevo libro']")).click();
    return this.waitForModal();
  }

  async waitForModal(): Promise<WebElement> {
    return this.driver.wait(until.elementLocated(By.css("[role='dialog']")), 5000);
  }

  async fillModalField(dialog: WebElement, label: string, value: string): Promise<void> {
    const input = await dialog.findElement(By.xpath(`.//label[contains(., '${label}')]//input`));
    await input.sendKeys(Key.chord(Key.CONTROL, 'a'));
    await input.sendKeys(Key.BACK_SPACE);

    if (value) {
      await input.sendKeys(value);
    }
  }

  async submitModal(dialog: WebElement): Promise<void> {
    await dialog.findElement(By.xpath(".//button[normalize-space()='Guardar']")).click();
  }

  async closeModal(dialog: WebElement): Promise<void> {
    await dialog.findElement(By.xpath(".//button[normalize-space()='Cancelar']")).click();
    await this.driver.wait(until.stalenessOf(dialog), 5000);
  }

  async modalAlertText(dialog: WebElement): Promise<string> {
    const deadline = Date.now() + 5000;

    while (Date.now() < deadline) {
      const alerts = await dialog.findElements(By.css("[role='alert']"));
      if (alerts.length > 0) {
        return alerts[0]!.getText();
      }
      await new Promise((resolve) => setTimeout(resolve, 100));
    }

    throw new Error('No aparecio el mensaje de error del formulario.');
  }

  async bookItem(title: string): Promise<WebElement> {
    return this.driver.wait(until.elementLocated(By.xpath(`//li[contains(., '${title}')]`)), 5000);
  }

  async hasBook(title: string): Promise<boolean> {
    const items = await this.driver.findElements(By.xpath(`//li[contains(., '${title}')]`));
    return items.length > 0;
  }

  async itemHasButton(title: string, buttonText: string): Promise<boolean> {
    const buttons = await this.driver.findElements(
      By.xpath(`//li[contains(., '${title}')]//button[normalize-space()='${buttonText}']`)
    );
    return buttons.length > 0;
  }

  async waitForItemButton(title: string, buttonText: string, timeout = 5000): Promise<void> {
    await this.driver.wait(() => this.itemHasButton(title, buttonText), timeout);
  }

  async clickInItem(title: string, buttonText: string): Promise<void> {
    const item = await this.bookItem(title);
    await item.findElement(By.xpath(`.//button[normalize-space()='${buttonText}']`)).click();
  }

  async countItems(): Promise<number> {
    const items = await this.driver.findElements(By.css('ul li'));
    return items.length;
  }

  async allItemsFinished(): Promise<boolean> {
    const items = await this.driver.findElements(By.css('ul li'));
    if (items.length === 0) {
      return false;
    }

    for (const item of items) {
      const buttons = await item.findElements(By.xpath(".//button[normalize-space()='Desmarcar']"));
      if (buttons.length === 0) {
        return false;
      }
    }

    return true;
  }

  async selectStatus(value: StatusValue): Promise<void> {
    const element = await this.driver.findElement(
      By.xpath("//label[contains(., 'Estado')]//select")
    );
    await new Select(element).selectByValue(value);
  }

  async search(text: string): Promise<void> {
    const input = await this.driver.findElement(By.css("input[type='search']"));
    await input.sendKeys(Key.chord(Key.CONTROL, 'a'));
    await input.sendKeys(Key.BACK_SPACE);

    if (text) {
      await input.sendKeys(text);
    }
  }

  async filteredEmptyText(): Promise<string | null> {
    const messages = await this.driver.findElements(
      By.xpath("//p[contains(., 'No se encontraron libros con los filtros actuales.')]")
    );
    return messages.length > 0 ? messages[0]!.getText() : null;
  }

  async waitForItem(title: string, timeout = 5000): Promise<void> {
    await this.driver.wait(() => this.hasBook(title), timeout);
  }

  async waitForNoItem(title: string, timeout = 5000): Promise<void> {
    await this.driver.wait(async () => !(await this.hasBook(title)), timeout);
  }
}
