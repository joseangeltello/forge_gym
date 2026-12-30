export const navLinks = [
  { href: '#sede', label: 'La sede' },
  { href: '#zonas', label: 'Zonas' },
  { href: '#planes', label: 'Planes' },
  { href: '#cuenta', label: 'Cuenta' }
];

export const tickerItems = [
  'Musculación',
  'Cardio',
  'Funcional',
  'Clases grupales',
  'Sauna',
  'Baño turco'
];

export const zones = [
  {
    id: 'musculacion',
    index: '01',
    title: 'Musculación',
    text: 'Peso libre, racks, bancos y máquinas para construir fuerza con técnica.',
    tags: ['Peso libre', 'Racks', 'Máquinas guiadas'],
    image: '/assets/img/musculacion.webp',
    alt: 'Racks y pesas libres en la zona de musculación',
    wide: false
  },
  {
    id: 'cardio',
    index: '02',
    title: 'Cardiovascular',
    text: 'Trotadoras, elípticas y bicicletas para tu trabajo aeróbico y de resistencia.',
    tags: ['Trotadoras', 'Elípticas', 'Bicicletas'],
    image: '/assets/img/cardio.webp',
    alt: 'Trotadoras y elípticas en la zona cardiovascular',
    wide: false
  },
  {
    id: 'funcional',
    index: '03',
    title: 'Funcional',
    text: 'Kettlebells, cuerdas y espacio abierto para entrenar movimiento y potencia.',
    tags: ['Kettlebells', 'Cuerdas', 'Peso corporal'],
    image: '/assets/img/funcional.webp',
    alt: 'Zona funcional con kettlebells, cuerdas y cajones',
    wide: false
  },
  {
    id: 'clases',
    index: '04',
    title: 'Clases grupales',
    text: 'Sesiones dirigidas para entrenar en grupo, subir la energía y no soltar el ritmo.',
    tags: ['Sesiones dirigidas', 'Entreno en grupo', 'Energía'],
    image: '/assets/img/clases.webp',
    alt: 'Estudio de clases grupales con bicicletas y luces cálidas',
    wide: true
  },
  {
    id: 'humeda',
    index: '05',
    title: 'Zona húmeda',
    text: 'Sauna y baño turco para bajar pulsaciones, relajar la musculatura y cerrar el entrenamiento.',
    tags: ['Sauna', 'Baño turco', 'Recuperación'],
    image: '/assets/img/humeda.webp',
    alt: 'Zona húmeda con sauna de madera y baño turco',
    wide: true
  }
];

export const methodSteps = [
  {
    number: '01',
    title: 'Elige tu plazo',
    text: '3, 6 o 12 meses. Un solo pago y acceso durante todo el periodo.'
  },
  {
    number: '02',
    title: 'Entrena completo',
    text: 'Musculación, cardio, funcional, clases grupales y zona húmeda en una sola sede.'
  },
  {
    number: '03',
    title: 'Recupérate y vuelve',
    text: 'Cierra cada sesión con sauna o baño turco y regresa con todo al día siguiente.'
  }
];

const sharedFeatures = [
  'Musculación y zona cardiovascular',
  'Zona funcional y clases grupales',
  'Sauna y baño turco'
];

export const plans = [
  {
    id: 'p3',
    months: 3,
    name: 'Plan 3 meses',
    title: '3 meses',
    description: 'Para empezar tu rutina.',
    price: 250000,
    amount: '250.000',
    monthly: '≈ $83.333 / mes',
    saving: 'Acceso por 3 meses',
    featured: false,
    badge: null
  },
  {
    id: 'p6',
    months: 6,
    name: 'Plan 6 meses',
    title: '6 meses',
    description: 'Para afianzar el hábito.',
    price: 450000,
    amount: '450.000',
    monthly: '≈ $75.000 / mes',
    saving: 'Ahorras 10% frente al plan de 3 meses',
    featured: true,
    badge: 'Recomendado'
  },
  {
    id: 'p12',
    months: 12,
    name: 'Plan 12 meses',
    title: '12 meses',
    description: 'Para transformarte por completo.',
    price: 800000,
    amount: '800.000',
    monthly: '≈ $66.667 / mes',
    saving: 'Ahorras 20% frente al plan de 3 meses',
    featured: false,
    badge: 'Mejor precio'
  }
].map((plan) => ({
  ...plan,
  features: [
    `Acceso a la sede por ${plan.months} meses`,
    ...sharedFeatures
  ]
}));
