import { resetEvidence } from './evidence';

resetEvidence().catch((error) => {
  console.error('No se pudo preparar la carpeta de evidencias:', error);
  process.exit(1);
});
