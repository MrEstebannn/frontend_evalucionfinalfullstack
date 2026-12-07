import { useEffect, useRef, useState } from 'react';
import Navbar from './components/layout/Navbar';
import ContactoInfo from './components/home/ContactoInfo';
import MenuLateral from './components/layout/MenuLateral';
import LoginModal from './components/auth/LoginModal';
import RegistroModal from './components/auth/RegistroModal';
import CarritoModal from './components/carrito/CarritoModal';
import PagoTarjetaModal from './components/pago/PagoTarjetaModal';
import InicioPage from './pages/InicioPage';
import ProductosPage from './pages/ProductosPage';
import NosotrosPage from './pages/NosotrosPage';
import BlogsPage from './pages/BlogsPage';
import ContactoPage from './pages/ContactoPage';
import AdminPage from './pages/AdminPage';
import CategoriasPage from './pages/CategoriasPage';
import OfertasPage from './pages/OfertasPage';
import ProductoDetallePage from './pages/ProductoDetallePage';
import BlogDetallePage from './pages/BlogDetallePage';
import CheckoutPage from './pages/CheckoutPage';
import PagoCorrectoPage from './pages/PagoCorrectoPage';
import PagoErrorPage from './pages/PagoErrorPage';
import { ITEMS_MENU } from './data/catalogo';
import { useTienda } from './context/TiendaContext';
import { resumenDeCompra } from './utils/checkout';
import { identificarCompra, cerrarIntento } from './utils/solicitudCompra';
import { procesarPago } from './utils/pago';
import {
  empujarHistorial,
  estadoActual,
  reemplazarHistorial,
} from './utils/historial';

export default function App() {
  const {
    carrito,
    sesion,
    crearOrden,
    notificar,
  } = useTienda();
  const inicial = estadoActual() ?? { seccion: 'inicio', params: {} };
  const [seccion, setSeccion] = useState(inicial.seccion ?? 'inicio');
  const [params, setParams] = useState(inicial.params ?? {});
  const [modal, setModal] = useState(null);
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [busquedaNavbar, setBusquedaNavbar] = useState({ texto: '', n: 0 });
  const [datosEntrega, setDatosEntrega] = useState(null);

  const solicitudCompra = useRef(null);
  const procesando = useRef(false);
  const cerrarModal = () => setModal(null);

  useEffect(() => {
    if (!estadoActual()?.seccion) {
      reemplazarHistorial({ seccion: 'inicio', params: {} });
    }

    const alVolver = (evento) => {
      setSeccion(evento.state?.seccion ?? 'inicio');
      setParams(evento.state?.params ?? {});
      setModal(null);
      setMenuAbierto(false);
    };

    window.addEventListener('popstate', alVolver);
    return () => window.removeEventListener('popstate', alVolver);
  }, []);

  const irA = (destino, nuevosParams = {}) => {
    empujarHistorial({ seccion: destino, params: nuevosParams });
    setSeccion(destino);
    setParams(nuevosParams);
    setMenuAbierto(false);
    setModal(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const irAAncla = (idAncla) => {
    irA('inicio');
    setTimeout(() => {
      document.getElementById(idAncla)?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  const buscarDesdeNavbar = (texto) => {
    setBusquedaNavbar((anterior) => ({ texto, n: anterior.n + 1 }));
    irA('productos');
  };

  const seleccionarItemMenu = (item) => (
    item.tipo === 'ancla' ? irAAncla(item.destino) : irA(item.destino)
  );

  const alLoginExitoso = async credenciales => {
    try {
      const usuario = await sesion.iniciarSesion(credenciales);
      notificar('¡Bienvenido/a, ' + usuario.nombre + '!');
      if (usuario.tipo === 'Vendedor') irA('admin');
      else cerrarModal();
      return { ok: true, usuario };
    } catch (error) { return { ok: false, error: error.message }; }
  };

  const cerrarSesionCliente = async () => {
    try {
      await sesion.cerrarSesion();
      irA('inicio');
      notificar('Sesión cerrada.', 'secondary');
    } catch (error) { notificar(error.message, 'danger'); }
  };

  const alRegistrar = async datos => {
    try {
      await sesion.registrar(datos);
      notificar('Usuario registrado exitosamente.');
      cerrarModal();
      return { ok: true };
    } catch (error) { return { ok: false, error: error.message }; }
  };

  const iniciarCheckout = () => {
    const directa = carrito.items.find(item => item.tipoAcademia === 'clase');
    if (directa && (carrito.items.length !== 1 || directa.cantidad !== 1)) {
      notificar('Compra una clase por separado para confirmar su cupo.', 'danger');
      return;
    }
    irA('checkout');
  };
  const continuarAlPago = (datos) => {
    setDatosEntrega(datos);
    setModal('pago');
  };

  const alPagoProcesado = async (tarjeta) => {
    const resultado = procesarPago(tarjeta);
    const resumen = resumenDeCompra({
      items: carrito.items,
      descuento: carrito.descuento,
      opcionEntrega: datosEntrega?.opcionEntrega,
    });
    const items = carrito.items.map((item) => ({ ...item }));

    if (!resultado.ok) {
      irA('pago-error', { motivo: resultado.motivo, resumen, items });
      return;
    }

    if (procesando.current) return;
    const compra = {
      entrega: datosEntrega,
      cupon: carrito.cupon,
      items: items.map(({ nombre, talla, cantidad, idProducto, tipoAcademia, idAcademia }) => ({
        nombre, cantidad, idProducto, tipoAcademia, idAcademia, talla: talla ?? nombre.match(/\\(Talla (.+)\\)$/)?.[1],
      })),
    };
    procesando.current = true;
    let respuesta;
    try {
      solicitudCompra.current = await identificarCompra(compra, sesion.usuario?.run ?? 'invitado', solicitudCompra.current);
      respuesta = await crearOrden({ ...compra, solicitud: solicitudCompra.current.id });
    } finally { procesando.current = false; }
    if (!respuesta.ok) {
      if ([400, 404, 409].includes(respuesta.status)) {
        cerrarIntento(solicitudCompra.current.id);
        solicitudCompra.current = null;
      }
      return;
    }
    const orden = respuesta.registro;
    cerrarIntento(solicitudCompra.current.id);
    solicitudCompra.current = null;

    carrito.vaciarCarrito();
    setDatosEntrega(null);
    notificar('¡Pago procesado con éxito! Gracias por tu compra.');
    irA('pago-correcto', { orden, resumen: orden, items: orden.items });
  };

  const reintentarPago = () => {
    irA('checkout');
    setModal('pago');
  };

  if (sesion.usuario?.tipo === 'Vendedor' || (seccion === 'admin' && sesion.usuario?.tipo === 'Administrador')) {
    return <AdminPage onSalirATienda={() => irA('inicio')} onCerrarSesion={cerrarSesionCliente} />;
  }

  return (
    <>
      <Navbar
        cantidadCarrito={carrito.cantidadTotal}
        onIrInicio={() => irA('inicio')}
        onAbrirLogin={() => setModal('login')}
        onAbrirRegistro={() => setModal('registro')}
        onAbrirCarrito={() => setModal('carrito')}
        onAbrirMenu={() => setMenuAbierto(true)}
        onBuscar={buscarDesdeNavbar}
        usuario={sesion.usuario}
        onCerrarSesion={cerrarSesionCliente}
      />
      <MenuLateral
        abierto={menuAbierto}
        items={ITEMS_MENU.filter(item => item.destino !== 'admin' || sesion.usuario?.tipo === 'Administrador')}
        onCerrar={() => setMenuAbierto(false)}
        onSeleccionar={seleccionarItemMenu}
      />

      <main>
        {(seccion === 'inicio' || seccion === 'admin') && (
          <InicioPage
            onIrATienda={() => irA('productos')}
            onAbrirCarrito={() => setModal('carrito')}
          />
        )}
        {seccion === 'productos' && (
          <ProductosPage
            key={busquedaNavbar.n}
            busqueda={busquedaNavbar.texto}
            onVerDetalle={(id) => irA('producto-detalle', { id })}
          />
        )}
        {seccion === 'producto-detalle' && (
          <ProductoDetallePage
            id={params.id}
            onVolver={() => irA('productos')}
          />
        )}
        {seccion === 'categorias' && (
          <CategoriasPage
            id={params.id}
            onVerCategoria={(id) => irA('categorias', id == null ? {} : { id })}
            onVerDetalle={(id) => irA('producto-detalle', { id })}
          />
        )}
        {seccion === 'ofertas' && (
          <OfertasPage onVerDetalle={(id) => irA('producto-detalle', { id })} />
        )}
        {seccion === 'nosotros' && <NosotrosPage />}
        {seccion === 'blogs' && (
          <BlogsPage onVerBlog={(id) => irA('blog-detalle', { id })} />
        )}
        {seccion === 'blog-detalle' && (
          <BlogDetallePage
            id={params.id}
            onVolver={() => irA('blogs')}
          />
        )}
        {seccion === 'contacto' && <ContactoPage />}
        {seccion === 'checkout' && (
          <CheckoutPage
            usuario={sesion.usuario}
            onContinuar={continuarAlPago}
            onIrTienda={() => irA('productos')}
          />
        )}
        {seccion === 'pago-correcto' && (
          <PagoCorrectoPage
            {...params}
            onIrTienda={() => irA('productos')}
          />
        )}
        {seccion === 'pago-error' && (
          <PagoErrorPage
            {...params}
            onReintentar={reintentarPago}
            onCarrito={() => setModal('carrito')}
            onIrTienda={() => irA('productos')}
          />
        )}
      </main>
      <ContactoInfo />

      <LoginModal
        abierto={modal === 'login'}
        onCerrar={cerrarModal}
        onLoginExitoso={alLoginExitoso}
      />
      <RegistroModal
        abierto={modal === 'registro'}
        onCerrar={cerrarModal}
        onRegistrar={alRegistrar}
      />
      <CarritoModal
        abierto={modal === 'carrito'}
        onCerrar={cerrarModal}
        onPagar={iniciarCheckout}
      />
      <PagoTarjetaModal
        abierto={modal === 'pago'}
        onCerrar={cerrarModal}
        onPagoExitoso={alPagoProcesado}
      />
    </>
  );
}
