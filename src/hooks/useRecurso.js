import { useEffect, useState } from 'react';
import { api } from '../api/tienda';

export default function useRecurso(ruta) {
  const [resultado, setResultado] = useState({});
  useEffect(() => {
    if (!ruta) return;
    let activa = true;
    api(ruta).then(
      datos => { if (activa) setResultado({ ruta, datos }); },
      error => { if (activa) setResultado({ ruta, error }); },
    );
    return () => { activa = false; };
  }, [ruta]);
  return resultado.ruta === ruta ? resultado : { cargando: Boolean(ruta) };
}