// Textos legales para Maison Decoupage (España — RGPD / LOPDGDD / LSSI-CE)
import { SITE_CONFIG } from "./config.js";

export const LEGAL_DOCS = {
  privacidad: {
    title: "Política de Privacidad",
    updated: "Última actualización: Diciembre 2026",
    html: `
      <p>En <strong>${SITE_CONFIG.brandName}</strong> nos comprometemos a proteger la privacidad de las personas que visitan nuestra web y realizan solicitudes de pedido o consulta, de conformidad con el Reglamento (UE) 2016/679 (RGPD) y la Ley Orgánica 3/2018 (LOPDGDD).</p>

      <h4>1. Responsable del tratamiento</h4>
      <p><strong>Marca:</strong> ${SITE_CONFIG.brandName}<br/>
      <strong>Correo electrónico de contacto:</strong> ${SITE_CONFIG.email}<br/>
      <strong>Sitio web:</strong> ${SITE_CONFIG.domain}</p>

      <h4>2. Qué datos recogemos y con qué finalidad</h4>
      <ul>
        <li><strong>Solicitudes de pedido y consultas:</strong> nombre, correo electrónico, dirección de envío (si procede) y detalle de las piezas solicitadas. Se utilizan únicamente para confirmar disponibilidad, coordinar el pago y gestionar el envío artesanal.</li>
        <li><strong>Newsletter:</strong> correo electrónico facilitado voluntariamente para recibir avisos sobre nuevas piezas únicas y fechas de talleres.</li>
        <li><strong>Datos de navegación (solo si aceptas cookies):</strong> estadísticas agregadas mediante Google Analytics 4 y medición de campañas mediante Meta Pixel.</li>
      </ul>

      <h4>3. Base legal y conservación</h4>
      <p>El tratamiento se basa en tu consentimiento expreso al enviarnos un correo/solicitud o suscribirte, y en la ejecución de medidas precontractuales/contractuales cuando solicitas un pedido. Los datos se conservarán únicamente durante el tiempo necesario para gestionar tu pedido o mientras no solicites su supresión.</p>

      <h4>4. Destinatarios y transferencias</h4>
      <p>No cedemos tus datos a terceros salvo obligación legal o los proveedores estrictamente necesarios para la entrega del envío. En caso de aceptar cookies analíticas o de marketing, Google LLC y Meta Platforms pueden tratar datos de navegación bajo sus respectivos marcos de adecuación internacionales.</p>

      <h4>5. Tus derechos</h4>
      <p>Puedes ejercer en cualquier momento tus derechos de acceso, rectificación, supresión, oposición, limitación y portabilidad escribiendo a <strong>${SITE_CONFIG.email}</strong>. También puedes presentar una reclamación ante la Agencia Española de Protección de Datos (www.aepd.es).</p>
    `,
  },

  condiciones: {
    title: "Condiciones de Compra, Envíos y Devoluciones",
    updated: "Última actualización: Diciembre 2026",
    html: `
      <h4>1. Proceso de pedido y pago</h4>
      <p>En <strong>${SITE_CONFIG.brandName}</strong> no se realiza ningún cargo automático en la web. Al pulsar <em>«Finalizar pedido»</em>, se genera un correo electrónico con el resumen completo de tu cesta hacia <strong>${SITE_CONFIG.email}</strong>. Una vez recibido, nos pondremos en contacto contigo por correo electrónico para confirmar disponibilidad, plazo exacto de elaboración y facilitarte el enlace o método de pago.</p>

      <h4>2. Precios y descuentos por volumen</h4>
      <p>Todos los precios mostrados están en euros (€) e incluyen los impuestos aplicables. Al adquirir varias unidades se aplican automáticamente los siguientes descuentos por volumen sobre el subtotal:</p>
      <ul>
        <li>A partir de <strong>5 unidades:</strong> 5% de descuento.</li>
        <li>A partir de <strong>10 unidades:</strong> 7,5% de descuento.</li>
        <li>A partir de <strong>25 unidades:</strong> 10% de descuento.</li>
        <li>A partir de <strong>50 unidades:</strong> 15% de descuento.</li>
        <li>A partir de <strong>90 unidades:</strong> 25% de descuento.</li>
      </ul>

      <h4>3. Envíos y plazos</h4>
      <ul>
        <li><strong>Gastos de envío:</strong> 10,00 € en envíos estándar.</li>
        <li><strong>Envío gratuito:</strong> para pedidos con un importe superior a <strong>100,00 €</strong> (una vez aplicados descuentos).</li>
        <li><strong>Plazo estimado:</strong> al tratarse de piezas artesanales elaboradas a mano, la preparación habitual es de 4 a 7 días laborables (en encargos grandes o bodas se acordará la fecha exacta antes del pago).</li>
      </ul>

      <h4>4. Devoluciones y roturas en transporte</h4>
      <ul>
        <li><strong>Derecho de desistimiento (14 días):</strong> para piezas estándar no personalizadas dispones de 14 días naturales desde la recepción para solicitar la devolución, siempre que el producto se devuelva sin usar y en su embalaje protector original.</li>
        <li><strong>Piezas personalizadas:</strong> conforme al art. 103.c del TRLGDCU, los artículos personalizados bajo encargo (como platos con iniciales o encargos a medida para eventos) no admiten devolución salvo defecto de fabricación o rotura.</li>
        <li><strong>Rotura en el transporte:</strong> si alguna pieza de cristal llegara dañada, escríbenos en las primeras 48 horas a <strong>${SITE_CONFIG.email}</strong> adjuntando fotos del embalaje y de la pieza, y la repondremos sin coste adicional.</li>
      </ul>

      <h4>5. Cuidado artesanal</h4>
      <p>Las bandejas de cristal con decoupage inverso deben lavarse <strong>a mano</strong> con agua tibia y jabón neutro, secándolas suavemente con un paño. No son aptas para lavavajillas ni microondas.</p>
    `,
  },

  cookies: {
    title: "Política de Cookies",
    updated: "Última actualización: Diciembre 2026",
    html: `
      <p>Esta web utiliza cookies y tecnologías similares para garantizar su funcionamiento básico y, <strong>únicamente si nos das tu consentimiento</strong>, para analizar visitas y medir campañas.</p>

      <h4>1. Cookies técnicas o necesarias (siempre activas)</h4>
      <p>Permiten guardar los productos que añades a tu cesta (<code>localStorage</code>) y recordar tu preferencia sobre el aviso de cookies. No requieren consentimiento porque son imprescindibles para el funcionamiento de la tienda.</p>

      <h4>2. Cookies de análisis — Google Analytics 4</h4>
      <p>Solo se cargan si pulsas <em>«Aceptar todas»</em>. Nos ayudan a entender de forma agregada qué secciones y bandejas interesan más para mejorar el catálogo. Proveedor: Google LLC (cookies como <code>_ga</code>, <code>_ga_*</code>).</p>

      <h4>3. Cookies de marketing — Meta Pixel</h4>
      <p>Solo se cargan si pulsas <em>«Aceptar todas»</em>. Permiten medir la eficacia de publicaciones y anuncios en Instagram y Facebook. Proveedor: Meta Platforms, Inc. (cookie <code>_fbp</code>).</p>

      <h4>4. Cómo cambiar o revocar tu consentimiento</h4>
      <p>Puedes cambiar tu elección en cualquier momento haciendo clic en el enlace <strong>«Configurar cookies»</strong> en el pie de página de la web, o eliminando las cookies desde los ajustes de tu navegador.</p>
    `,
  },
};
