Aquí tienes el **`README.md`** enfocado en cómo funciona la **versión de producción** (el problema, el flujo real, los retos técnicos en Android y las herramientas), aclarando de forma breve que este repositorio público es la demo para poder probar la app sin datos reales ni servidores:

```markdown
# Alerta Yape

Sistema web y móvil (Android) que detecta pagos de Yape en tiempo real, los guarda en un historial diario y los anuncia automáticamente por voz.

> **Nota:** Este repositorio público contiene la **versión demo** (con datos simulados localmente) para probar la interfaz y la lectura por voz sin conectar un celular real ni exponer credenciales. El código de producción está en un repositorio privado. No es una app oficial de Yape.

## ¿Cuál es el problema?

En muchos negocios pequeños (bodegas, tiendas, comercios, restaurantes, etc), cada vez que un cliente paga con Yape el dueño, cajero o empleado tiene que dejar de atender para revisar el celular, verificar el monto y comprobar el código de seguridad. En horas punta es fácil retrasarse, confundirse o pasar por alto un pago.

## ¿Qué soluciona?

La aplicación lee en voz alta cada pago apenas llega (nombre del remitente, monto y código de seguridad dígito por dígito si lo incluye) y lo registra en un panel con el resumen del día. Así el negocio confirma el cobro al instante sin tocar el teléfono.

### ¿Por qué usar esto si existe Yape Empresa?

Aunque **Yape Empresa** ofrece perfiles de *Ayudante* para evitar prestar la cuenta principal, esta app cubre tres puntos prácticos en el día a día de un negocio pequeño:

1. **Sin depender de comisiones o requisitos de Yape Empresa:** Muchas bodegas y emprendimientos siguen usando una cuenta regular para evitar condiciones o comisiones sobre su volumen de ventas.
2. **Confirmación sin mirar la pantalla:** Incluso con un perfil de *Ayudante*, el encargado tiene que dejar de atender, desbloquear el celular y revisar si llegó el pago. Con la voz, la confirmación es inmediata y manos libres.
3. **Capa de solo lectura y seguridad:** El dueño puede mantener su celular principal guardado y bloqueado mientras recibe los pagos. En la caja solo se escucha la alerta por voz y se ve el historial de solo lectura, sin dar acceso a la cuenta de Yape ni a transferencias.

## ¿Cómo funciona la versión de producción?

El flujo completo en producción es:

```text
Notificación de Yape (Android)
        │
        ▼
   MacroDroid (intercepta la notificación y extrae los datos con Regex)
        │
        ▼
     Supabase (guarda el pago y lo envía en tiempo real)
        │
        ▼
App Web / APK (muestra el historial y anuncia el pago por voz)
```

1. **Captura en Android:** Un celular Android recibe la notificación push de Yape.
2. **MacroDroid:** Detecta esa notificación en segundo plano y usa expresiones regulares (*Regex*) para separar el remitente, el monto y el código de seguridad (cuando viene incluido).
3. **Supabase:** Recibe el pago desde MacroDroid, lo almacena en la base de datos y notifica en tiempo real a los dispositivos conectados.
4. **Alerta de voz:** La app (web o APK) recibe el evento, actualiza la pantalla y usa síntesis de voz para anunciar el cobro.

## Limitaciones y retos encontrados

- **Aplicación en primer plano** Para que se reproduzca la voz en los dispositivos móbiles, la aplicación (abierta en un nevagador, sea Chrome, Firefox, etc) o apk debe mantenerse abierta en primer plano y, preferentemente, con la pantalla encendida. 
- **Android vs. iPhone:** iOS no permite que apps de terceros lean notificaciones de Yape en segundo plano, por lo que el equipo que captura los pagos debe ser Android. Sin embargo, el panel web y la alerta de voz sí pueden abrirse desde un iPhone.
- **Restricciones de batería (Xiaomi / MIUI / HyperOS):** El sistema suele cerrar apps en segundo plano y desconectar el permiso de lectura de notificaciones. Para evitarlo en producción, hay que activar *Inicio automático*, quitar restricciones de batería y bloquear MacroDroid en apps recientes.
- **Voz en Android:** En lugar de depender solo de `window.speechSynthesis` (que falla o se corta en varios WebViews de Android), se usó el plugin nativo `@capacitor-community/text-to-speech`.


## Tecnologías usadas

*En este repo se reemplazó MacroDroid y Supabase por botones de simulación local para que cualquiera pueda probar la interfaz y la voz al instante*

- **Producción (captura y datos):** MacroDroid + Supabase
- **Frontend:** React + TypeScript (Vite) + Tailwind CSS
- **App Android:** Capacitor + `@capacitor-community/text-to-speech`
- **Respaldo de voz en web:** Web Speech API (`window.speechSynthesis`)


## Cómo probar la demo

### Descargar APK (Android)
Puede descargar la última versión compilada desde [Releases](https://github.com/RicklideD/NotiYape/releases/latest).

*(En celulares Xiaomi/Redmi es normal que aparezca el escaneo de seguridad una vez al instalar un APK externo).*

### Correrlo en local

```bash
git clone [https://github.com/RicklideD/NotiYape.git](https://github.com/RicklideD/NotiYape.git)
cd NotiYape
pnpm install
pnpm dev
```

Para compilar y sincronizar con Android Studio:
```bash
pnpm build && npx cap sync android
```
*(Si Android Studio muestra un error de compatibilidad con Gradle 9, en `android/gradle/wrapper/gradle-wrapper.properties` usa `gradle-8.13-all.zip`).*

```