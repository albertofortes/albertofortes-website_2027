import { notFound } from 'next/navigation'

// Componente de servidor. Ruta catch-all: cualquier URL bajo un locale válido
// que no coincida con una ruta específica llega aquí y debe ser una 404.
// Las rutas específicas (p. ej. /[lang]/blog, /[lang]/cookies) tienen prioridad
// sobre este catch-all, por lo que no se interceptan.
export default async function CatchAllPage({
  params,
}: {
  params: Promise<{ lang: string; rest: string[] }>
}) {
  // Consumimos params para alinearnos con el contrato de segmentos dinámicos de
  // Next 16 (params es un Promise), pero el resultado es siempre el mismo.
  await params

  // notFound() tiene tipo de retorno `never`: lanza NEXT_HTTP_ERROR_FALLBACK;404,
  // termina el renderizado del segmento y delega en app/[lang]/not-found.tsx.
  // No se produce JSX.
  notFound()
}
