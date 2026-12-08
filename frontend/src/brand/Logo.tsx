import logoDark from './foliante-logo-dark.svg';
import logoLight from './foliante-logo-light.svg';

interface LogoProps {
  theme: 'light' | 'dark';
  height?: number;
}

export function Logo({ theme, height = 40 }: LogoProps) {
  return <img src={theme === 'dark' ? logoDark : logoLight} alt="Foliante" height={height} />;
}
