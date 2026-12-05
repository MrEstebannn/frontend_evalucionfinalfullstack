import { useEffect, useState } from 'react';
import { api } from '../api/tienda';

export default function usePublicaciones(ruta) {
  const [resultado, setResultado] = useState({});
  useEffect(() => {
    let activa = true;
    api(ruta).then(
      datos => { if (activa) setResultado({ ruta, datos }); },
      error => { if (activa) setResultado({ ruta, error }); },
    );
    return () => { activa = false; };
  }, [ruta]);
  return resultado.ruta === ruta ? resultado : { cargando: true };
}