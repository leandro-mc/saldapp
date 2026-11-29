# SaldApp

> Read in English: [README.md](README.md)

### [Probar la demo en línea →](https://saldapp-eight.vercel.app/)

Sin instalar nada ni registrarse. Funciona en modo demo: no hay servidor detrás, los datos son ficticios y tus cambios quedan en tu navegador.

Aplicación web full-stack para **dividir gastos en grupo**. Creás un grupo, agregás integrantes y gastos, y SaldApp calcula el balance de cada uno y los pagos que saldan todas las deudas en **pocas transferencias**.

Este monorepo contiene las dos partes del proyecto, conservando el historial completo de commits de cada una:

| Carpeta | Qué es | Stack |
|---|---|---|
| [`backend/`](backend) | API REST, lógica de dominio y persistencia | Java 21, Spring Boot, JPA, PostgreSQL, Maven |
| [`frontend/`](frontend) | Cliente web (SPA) | React 19, Vite, React Router 7, Tailwind CSS 4 |

## Cómo funciona

Todos los datos de las capturas son ficticios.

### 1. Elegí un grupo

La pantalla de inicio lista todos los grupos, del más nuevo al más antiguo y de a 10 por página, con su estado (abierto o cerrado), cantidad de integrantes, total gastado y fecha de inicio.

<p>
  <img src="frontend/docs/screenshots/home.png" width="800" alt="Inicio: lista paginada de grupos junto a los formularios para crear un grupo o entrar con su ID">
</p>

### 2. Creá un grupo

Ponele nombre, moneda y fecha de inicio; la descripción es opcional.

<p>
  <img src="frontend/docs/screenshots/create-group.png" width="360" alt="Formulario para crear un grupo, ya completado">
</p>

### 3. Agregá a las personas y lo que pagó cada una

Las dos ventanas quedan abiertas después de guardar y confirman lo que se agregó, así podés cargar todo el grupo y sus gastos de una sola vez.

<p>
  <img src="frontend/docs/screenshots/add-integrant.png" width="400" alt="Ventana para agregar un integrante, con la confirmación del anterior">
  <img src="frontend/docs/screenshots/add-expense.png" width="400" alt="Ventana para agregar un gasto: quién pagó, descripción, monto y fecha">
</p>

### 4. Mirá quién le debe a quién

La página del grupo muestra el total, la cuota por persona y el balance de cada integrante. **Cómo saldar las cuentas** lista los pagos que cancelan todas las deudas. **Ver gastos** abre lo que pagó una persona, para editarlo o eliminarlo.

<p>
  <img src="frontend/docs/screenshots/open-group.png" width="800" alt="Grupo abierto con balances, pagos sugeridos y los gastos de un integrante">
</p>

### 5. Cerrá el grupo

Antes de cerrar se pide confirmación. A partir de ahí el grupo es de solo lectura y conserva su liquidación final.

<p>
  <img src="frontend/docs/screenshots/close-group.png" width="400" alt="Ventana de confirmación antes de cerrar un grupo">
</p>
<p>
  <img src="frontend/docs/screenshots/closed-group.png" width="800" alt="Grupo cerrado en solo lectura con la liquidación final">
</p>

### En el teléfono

<p>
  <img src="frontend/docs/screenshots/mobile-home.png" width="270" alt="Pantalla de inicio en un teléfono">
  <img src="frontend/docs/screenshots/mobile-group.png" width="270" alt="Balances de un grupo en un teléfono">
</p>

## Funcionalidades

| Área | Qué se puede hacer |
|---|---|
| Grupos | Verlos todos (10 por página), crearlos, editar nombre, descripción y moneda, y cerrarlos. Hay 16 símbolos de moneda para elegir |
| Integrantes | Agregar, renombrar y eliminar. No se puede eliminar a quien tiene gastos |
| Gastos | Agregar, editar y eliminar; revisarlos por integrante |
| Balances | Se actualizan con cada cambio. El total se reparte en partes iguales, los centavos sobrantes se distribuyen de a uno y los balances siempre suman cero |
| Liquidación | Quién le paga a quién y cuánto, en pocas transferencias |
| Usabilidad | Diseño adaptable, validación campo por campo, confirmación antes de acciones destructivas, estados de carga y de error |
| API | API REST con respuestas de error consistentes y documentación interactiva (Swagger UI) |
| Modo demo | La app web puede correr sin backend, con una API simulada en el navegador y datos de ejemplo ([guía](frontend/docs/demo-mode.md)) |

## Puntos destacados

- **Reparto exacto al centavo:** `BalanceCalculator` redondea cada cuota hacia abajo y reparte los centavos restantes, de modo que las cuotas difieren a lo sumo en un centavo y no se pierde ni se inventa dinero.
- **Algoritmo de liquidación:** `SettlementCalculator` separa deudores y acreedores con dos colas de prioridad y empareja repetidamente la mayor deuda con el mayor crédito, manteniendo bajo el número de transacciones. Usa `BigDecimal` para el dinero, y las dos calculadoras están cubiertas con tests unitarios.
- **Backend limpio / hexagonal:** modelo de dominio puro, casos de uso detrás de puertos de entrada/salida, y adaptadores web y de persistencia.
- **Modo demo con pruebas de paridad:** la API simulada porta las dos calculadoras a JavaScript y se compara con resultados generados por las clases Java reales.
- **Frontend organizado por dominio:** componentes, hooks y servicios agrupados por recurso (grupo, gasto, integrante, liquidación).

## Arquitectura

```
┌────────────────────┐   HTTP / JSON   ┌──────────────────────────┐     ┌────────────┐
│  frontend (React)  │ ──────────────▶ │  backend (Spring Boot)   │ ──▶ │ PostgreSQL │
│  Vite · :5173      │ ◀────────────── │  API REST · :8080        │ ◀── │   :5435    │
└────────────────────┘                 └──────────────────────────┘     └────────────┘
```

## Ejecutar con Docker (recomendado)

El único requisito es **Docker** (con Compose). No hace falta JDK, Maven ni Node.

```bash
git clone https://github.com/leandro-mc/saldapp.git
cd saldapp
docker compose up --build
```

Después abrí **http://localhost:5173**. En el primer arranque un servicio `seed` de una sola ejecución carga datos de demo ficticios (3 grupos: un viaje abierto con 7 integrantes y 12 gastos, un grupo de casa compartida y un grupo cerrado), para que haya algo que ver desde el principio. La pantalla de inicio lista todos los grupos, del más nuevo al más antiguo y de a 10 por página (`GET /groups?page=0`). No hay cuentas, así que cualquiera que llegue a la app los ve todos.

| Servicio | URL |
|---|---|
| App web | http://localhost:5173 |
| API | http://localhost:8080 |
| Swagger UI | http://localhost:8080/swagger-ui/index.html |
| PostgreSQL | `localhost:5435` (`saldapp` / `saldapp`) |

Comandos útiles:

```bash
docker compose up --build -d      # correr en segundo plano
docker compose logs -f backend    # ver los logs de la API
docker compose down               # detener (los datos quedan en un volumen)
docker compose down -v            # detener y borrar la base; los datos de demo se recargan en el próximo up
```

Los puertos, las credenciales de la BD y `SEED_DEMO_DATA=false` (arrancar con la base vacía) se cambian copiando [`.env.example`](.env.example) a `.env`. El seed solo corre sobre una base vacía, así que nunca toca los grupos que hayas creado vos. También podés ejecutarlo a mano contra cualquier API en marcha: `node seed/seed.mjs`.

## Ejecutar sin Docker

Requisitos: JDK 21+, Maven, Docker (para PostgreSQL) y Node.js 22+.

```bash
git clone https://github.com/leandro-mc/saldapp.git
cd saldapp

# 1. Backend  (API en http://localhost:8080, Swagger UI en /swagger-ui/index.html)
cd backend
cp .env.example .env          # configurar credenciales de la BD
docker compose up -d          # PostgreSQL en el puerto 5435
mvn spring-boot:run

# 2. Frontend (otra terminal, app en http://localhost:5173)
cd frontend
cp .env.example .env          # VITE_API_BASE_URL=http://localhost:8080
npm install
npm run dev
```

Más detalle en el README de cada proyecto: [backend](backend/README.es.md) · [frontend](frontend/README.es.md).

## Notas del repositorio

Este repositorio se armó uniendo los antiguos `saldapp-backend` y `saldapp-frontend` (reescritos dentro de `backend/` y `frontend/`) para conservar el historial de ambos: `git log -- backend` y `git log -- frontend` muestran los commits propios de cada proyecto. Las ramas laterales sin integrar se conservan como `backend/dev`, `frontend/dev` y `frontend/agents-mejorar-interfaz-gastos`.

## Licencia

[MIT](backend/LICENSE)
