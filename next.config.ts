import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Permite abrir el servidor de desarrollo desde el celular por la IP
  // local de la red Wi-Fi (p.ej. http://192.168.x.x:3000). Sin esto, Next
  // bloquea con 403 los assets internos cuando el origen no es localhost,
  // lo que impide que React hidrate y deja invisible todo el contenido que
  // depende de JS (como las animaciones de aparición al hacer scroll).
  // Next solo entiende patrones tipo dominio (segmentos separados por "."
  // con "*" de comodín), no notación CIDR — así que "192.168.0.0/16" no
  // funciona; esto sí cubre cualquier IP de una red Wi-Fi doméstica típica.
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*"],
};

export default nextConfig;
