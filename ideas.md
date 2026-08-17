# Dirección visual de RuitzoLIVE

## Tres caminos posibles

### Theme Name: Archivo Op-art
Very Brief Intro: Una identidad editorial monocromática que convierte el caos de internet en una portada de zine: tinta, papel, retículas y una señal ácida para orientar la mirada.
Probability: 0.07

### Theme Name: Terminal de Clips
Very Brief Intro: Una interfaz oscura inspirada en monitores de edición, timelines y dashboards de streaming, con una sensación más técnica y modular.
Probability: 0.04

### Theme Name: Patio Pop Digital
Very Brief Intro: Un lenguaje más luminoso, juguetón y de stickers, con colores primarios, cards redondeadas y una lectura más casual de creador independiente.
Probability: 0.02

## Enfoque elegido: Archivo Op-art

### Design Movement
Editorial zine contemporáneo mezclado con op-art de impresión risográfica y cultura visual de internet.

### Core Principles
La interfaz debe sentirse **impresa, inquieta y legible**. El blanco roto y el negro funcionan como papel y tinta; la textura aparece en zonas puntuales, no detrás de cada texto. La composición privilegia una columna editorial amplia junto a un rail social estrecho. La señal ácida solo destaca acciones y estados importantes.

### Color Philosophy
El negro carbón sostiene la atención y conserva el ADN visual del blog. El blanco hueso evita el contraste clínico de blanco puro y recuerda una página impresa. El verde ácido `#c7ff2f` es la firma de RuitzoLIVE: se usa como marcador, foco, hover y llamada, nunca como relleno dominante.

### Layout Paradigm
Estructura de revista: masthead asimétrico, hero con imagen recortada y texto alineado a la izquierda, navegación social como columna lateral sticky y feed de publicaciones apilado en una secuencia editorial. En móvil, el rail se convierte en una banda horizontal desplazable y el contenido conserva su ritmo vertical.

### Signature Elements
El sitio repite tres motivos: pequeños marcadores de registro en verde ácido, etiquetas tipo cinta adhesiva para categorías y fondos de tinta op-art usados como textura de baja frecuencia.

### Interaction Philosophy
Las interacciones se sienten como manipular una publicación física: los enlaces se subrayan o desplazan ligeramente, las cards elevan un borde de tinta y el foco de teclado queda marcado con un rectángulo verde. Nada depende exclusivamente del color; cada acción tiene texto o icono accesible.

### Animation
Las entradas del feed aparecen con una elevación corta y un desplazamiento de 12px, escalonadas entre 40 y 70ms. Los hovers solo transforman `transform`, `opacity` y color en menos de 220ms. El hero puede tener un movimiento lento de la textura, pero se desactiva con `prefers-reduced-motion: reduce`. Los botones responden con una escala de 0.97 al presionarse.

### Typography System
Display: **Archivo Black**, en mayúsculas controladas para titulares y números. UI y cuerpo: **Oswald**, con pesos 400 y 600, para conservar la voz condensada del blog sin cargar 50 familias. Texto auxiliar: sistema sans-serif, con interlineado generoso. Los titulares principales usan `clamp(3rem, 8vw, 8rem)` y una línea compacta; el cuerpo nunca baja de 16px.

### Brand Essence
Archivo vivo de clips, reels y rarezas de RuitzoLIVE para quienes prefieren descubrir algo inesperado antes que consumir otra portada genérica. Personalidad: **irreverente, artesanal, impredecible**.

### Brand Voice
Los titulares son directos, juguetones y específicos; las CTAs suenan a invitación de comunidad, no a publicidad corporativa. Ejemplos: “Mira lo que sobrevivió al timeline” y “Entra al archivo y encuentra tu próximo clip raro”.

### Wordmark & Logo
El wordmark usa una composición tipográfica condensada con una barra diagonal verde que atraviesa la última palabra. El símbolo independiente es un vórtice óptico compacto con una raya de rayo, sin letras, para favicon, avatar y marcador de registro.

### Signature Brand Color
Verde ácido de registro `#c7ff2f`.

## Style Decisions

- El sitio nuevo conserva la energía oscura y experimental del blog, pero elimina el desbordamiento horizontal, la saturación de widgets y los bloques sin jerarquía.
- El contenido principal debe ser el feed de publicaciones; los enlaces sociales funcionan como navegación contextual, no como una lista dominante.
- El hero usa una imagen original generada para el proyecto y el símbolo de marca se reutiliza solo en navegación y favicon.
- Los embeds externos se presentan dentro de contenedores responsivos con títulos accesibles y estados de carga o fallo explícitos.
- La portada no inventa reseñas, ratings ni testimonios; solo muestra publicaciones y enlaces existentes.

> Pregunta de control: ¿Esta decisión refuerza la idea de un archivo editorial impredecible o la diluye en una plantilla genérica?
