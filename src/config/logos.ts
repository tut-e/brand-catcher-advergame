const svgToDataUrl = (svg: string): string =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;

export const PRESET_LOGOS = {
  // Минималистичная чашка кофе с кибер-искрой
  coffee: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">
    <defs>
        <linearGradient id="cyberGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#a605bb" />
        <stop offset="100%" stop-color="#FFD60A" />
        </linearGradient>
    </defs>

    <!-- Тёмный фон с более мягким скруглением под иконку вкладки -->
    <rect width="256" height="256" rx="56" fill="#0B132B" />

      <!-- Крупная молния (кибер-искра) -->
    <polygon points="130,26 94,82 120,82 108,124 156,64 128,64" fill="url(#cyberGrad)" />

     <!-- Упрощённая массивная чашка (заливка вместо тонкой обводки) -->
    <path d="M 54 114 H 170 V 162 C 170 194 146 214 112 214 C 78 214 54 194 54 162 Z" fill="#FFFFFF" />

    <!-- Утолщённая ручка чашки -->
    <path d="M 166 130 H 192 C 208 130 218 140 218 156 C 218 172 208 182 192 182 H 166"
            fill="none" stroke="#FFFFFF" stroke-width="20" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  `),

  // Облако с импульсом для IT-стартапа
  startup: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256" preserveAspectRatio="xMidYMid meet">
    <!-- Тёмный фон -->
    <rect width="256" height="256" rx="56" fill="#0B132B" />

    <!-- Монолитное белое окно терминала -->
    <rect x="34" y="48" width="188" height="160" rx="32" fill="#FFFFFF" />

    <!-- Стрелка терминала > -->
     <polyline points="72,102 108,132 72,162"
                fill="none" stroke="#00E5FF" stroke-width="22"
                stroke-linecap="round" stroke-linejoin="round" />

    <!-- Нижний курсор _ -->
    <line x1="130" y1="162" x2="180" y2="162"
         stroke="#00E5FF" stroke-width="22" stroke-linecap="round" />
    </svg>
  `),

  // Узнаваемый профиль кроссовка со шнурками и амортизирующей подошвой
  sneakers: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256" preserveAspectRatio="xMidYMid meet">
    <!-- Тёмный фон-подложка -->
    <rect width="256" height="256" rx="56" fill="#0B132B" />

    <!-- Монолитный белый верх кроссовка -->
    <path fill="#FFFFFF" d="
        M 36 146
        V 84
        C 54 96 80 96 96 78
        L 110 68
        L 164 114
        C 192 118 220 124 224 146
        Z
    " />

    <!-- Массивная голубая подошва (отделена чётким зазором от верха) -->
     <rect x="32" y="158" width="194" height="24" rx="12" fill="#FFD60A" />
    </svg>
  `),
};
