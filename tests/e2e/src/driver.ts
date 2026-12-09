import { Builder, type WebDriver } from 'selenium-webdriver';
import { Options } from 'selenium-webdriver/chrome';
import { HEADLESS } from './config';

export async function createDriver(): Promise<WebDriver> {
  const options = new Options();

  if (HEADLESS) {
    options.addArguments('--headless=new');
  }

  options.addArguments('--window-size=1280,900', '--disable-gpu');

  return new Builder().forBrowser('chrome').setChromeOptions(options).build();
}
