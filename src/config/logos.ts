const svgToDataUrl = (svg: string): string =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;

export const PRESET_LOGOS = {
  // Минималистичная чашка кофе с кибер-искрой
  coffee: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256">
        <defs>
            <linearGradient id="cyberGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#00E5FF" />
                <stop offset="100%" stop-color="#FFD60A" />
            </linearGradient>
            <filter id="glow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="3.5" result="blur" />
                <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                </feMerge>
            </filter>
        </defs>

        <!-- Тёмный фон для контраста светящихся элементов -->
        <rect width="256" height="256" rx="36" fill="#0B132B" />

        <!-- Блюдце (белое) -->
        <line x1="68" y1="196" x2="176" y2="196" stroke="#FFFFFF" stroke-width="5"
            stroke-linecap="round" />

        <!-- Корпус чашки (белый) -->
        <path d="M 78 106 H 166 V 154 C 166 175 149 188 128 188 H 116 C 95 188 78 175 78 154 Z"
            fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linejoin="round" />

        <!-- Ручка чашки (белая) -->
        <path d="M 166 118 H 184 C 194 118 200 125 200 136 C 200 147 194 154 184 154 H 166"
            fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />

        <!-- Кибер-искра (градиент от голубого к жёлтому) -->
        <polygon points="126,44 108,74 122,74 116,96 140,64 125,64"
            fill="url(#cyberGrad)" filter="url(#glow)" />

        <!-- Цифровые пиксели-искры (голубой и жёлтый) -->
        <rect x="94" y="58" width="5" height="5" rx="1" fill="#00E5FF" filter="url(#glow)" />
        <rect x="148" y="80" width="4" height="4" rx="1" fill="#FFD60A" filter="url(#glow)" />
        <rect x="143" y="48" width="3.5" height="3.5" rx="1" fill="#00E5FF" />
    </svg>
  `),

  // Облако с импульсом для IT-стартапа
  startup: svgToDataUrl(`
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256">
        <defs>
            <linearGradient id="pulseGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#00E5FF" />
                <stop offset="100%" stop-color="#FFD60A" />
            </linearGradient>
            <filter id="glow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="3.5" result="blur" />
                <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                </feMerge>
            </filter>
        </defs>

        <!-- Тёмный фон -->
        <rect width="256" height="256" rx="36" fill="#0B132B" />

        <!-- Контур облака (белый, разомкнутый по центру для прохождения импульса) -->
        <path
            d="M 68 158 H 58 C 40 158 28 144 28 128 C 28 113 39 100 54 98 C 60 72 84 54 112 54 C 143 54 168 77 171 107 C 188 109 202 123 202 141 C 202 151 197 158 188 158"
            fill="none" stroke="#FFFFFF" stroke-width="5.5" stroke-linecap="round"
            stroke-linejoin="round" />

        <!-- Линия цифрового импульса (градиент от голубого к жёлтому) -->
        <polyline points="74,158 98,158 110,124 128,184 146,136 156,158 182,158"
            fill="none" stroke="url(#pulseGrad)" stroke-width="5.5" stroke-linecap="round"
            stroke-linejoin="round" filter="url(#glow)" />

        <!-- Узловые точки-пиксели на концах импульса -->
        <circle cx="72" cy="158" r="4" fill="#00E5FF" filter="url(#glow)" />
        <circle cx="184" cy="158" r="4" fill="#FFD60A" filter="url(#glow)" />

        <!-- Цифровые частицы над облаком -->
        <rect x="178" y="72" width="5" height="5" rx="1" fill="#00E5FF" filter="url(#glow)" />
        <rect x="192" y="86" width="4" height="4" rx="1" fill="#FFD60A" />
    </svg>
  `),

  // Узнаваемый профиль кроссовка со шнурками и амортизирующей подошвой
  sneakers: svgToDataUrl(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256">
        <defs>
            <linearGradient id="soleGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#00E5FF" />
                <stop offset="100%" stop-color="#FFD60A" />
            </linearGradient>
            <filter id="glow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="3.5" result="blur" />
                <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                </feMerge>
            </filter>
        </defs>

        <!-- Тёмный фон -->
        <rect width="256" height="256" rx="36" fill="#0B132B" />

        <!-- Верхний силуэт кроссовка (белый) -->
        <path d="M 48 148 L 48 96 C 62 104 82 104 94 90 L 106 82 L 154 122 C 174 126 206 130 212 148 Z"
            fill="none" stroke="#FFFFFF" stroke-width="5.5" stroke-linecap="round"
            stroke-linejoin="round" />

        <!-- Вставка на пятке (голубая) -->
        <path d="M 48 124 H 68 V 148"
            fill="none" stroke="#00E5FF" stroke-width="4.5" stroke-linecap="round"
            stroke-linejoin="round" />

        <!-- Шнурки (три динамичных штриха под углом, жёлтые) -->
        <line x1="115" y1="98" x2="125" y2="88" stroke="#FFD60A" stroke-width="5" stroke-linecap="round" />
        <line x1="128" y1="109" x2="138" y2="99" stroke="#FFD60A" stroke-width="5"
            stroke-linecap="round" />
        <line x1="141" y1="120" x2="151" y2="110" stroke="#FFD60A" stroke-width="5"
            stroke-linecap="round" />

        <!-- Амортизирующая подошва (градиент от голубого к жёлтому со свечением) -->
        <path d="M 44 160 H 214 C 218 160 218 174 206 174 H 52 C 42 174 40 160 44 160 Z"
            fill="none" stroke="url(#soleGrad)" stroke-width="5.5" stroke-linejoin="round"
            filter="url(#glow)" />

        <!-- Воздушная капсула амортизации в пятке -->
        <rect x="60" y="164" width="32" height="6" rx="3" fill="#00E5FF" filter="url(#glow)" />

        <!-- Цифровые искры скорости позади пятки -->
        <rect x="28" y="114" width="5" height="5" rx="1" fill="#00E5FF" filter="url(#glow)" />
        <rect x="24" y="134" width="4" height="4" rx="1" fill="#FFD60A" />
    </svg>
  `),
};
