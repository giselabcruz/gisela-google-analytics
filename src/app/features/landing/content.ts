import { ServiceId } from '../../domain/services';

/** Textos de la página. Cámbialos aquí sin tocar los componentes. */
export interface ServiceContent {
  id: ServiceId;
  summary: string;
  points: string[];
}

export const AUDITS: ServiceContent[] = [
  {
    id: 'rgpd',
    summary:
      'Revisamos qué datos personales tratas, con qué base legal y cómo los proteges. Te decimos qué falta y por dónde empezar.',
    points: [
      'Registro de actividades de tratamiento',
      'Contratos con proveedores que acceden a datos',
      'Respuesta ante una brecha',
    ],
  },
  {
    id: 'nis2',
    summary:
      'Comprobamos si tu empresa puede entrar en el alcance de la directiva y qué medidas de ciberseguridad te faltan.',
    points: [
      'Alcance según tu sector y tamaño',
      'Análisis de riesgos',
      'Gestión de incidentes y de proveedores',
    ],
  },
  {
    id: 'iso27001',
    summary:
      'Evaluamos tu gestión de la seguridad de la información frente a la norma antes de que lo haga la entidad certificadora.',
    points: [
      'Diferencias con los requisitos y controles',
      'Declaración de aplicabilidad',
      'Plan para llegar a la certificación',
    ],
  },
];

export const FIREWALL = {
  summary:
    'Una barrera entre la red de tu empresa y el exterior. Pide una demostración y vemos cómo encaja en tu caso.',
};

/** Pasos en orden: la numeración de la página sigue esta lista. */
export const STEPS = [
  { title: 'Cuéntanos tu caso', text: 'Rellena el formulario y marca lo que te preocupa.' },
  {
    title: 'Diagnóstico gratuito',
    text: 'Una conversación de 30 minutos para entender tu empresa y fijar prioridades.',
  },
  { title: 'Auditoría', text: 'Revisamos documentos, sistemas y forma de trabajar.' },
  {
    title: 'Informe y plan de acción',
    text: 'Recibes lo que hemos encontrado, ordenado por urgencia.',
  },
];

export const QUESTIONS = [
  {
    id: 'nis2-obligatoria',
    question: '¿La NIS2 ya es obligatoria en España?',
    answer:
      'A 30 de noviembre de 2026, el BOE no ha publicado la ley española que incorpora la directiva NIS2 (UE) 2022/2555, aunque el plazo europeo terminó el 17 de octubre de 2024. Las obligaciones concretas dependerán de la ley que se apruebe. Prepararte ahora te permite llegar con las medidas en marcha.',
  },
  {
    id: 'certificado-iso',
    question: '¿Quién entrega el certificado ISO 27001?',
    answer:
      'Una entidad de certificación acreditada. Una auditoría previa sirve para encontrar y corregir carencias antes de esa evaluación.',
  },
  {
    id: 'preparacion',
    question: '¿Tengo que preparar algo para el diagnóstico?',
    answer: 'No. Basta con que nos cuentes a qué se dedica tu empresa y qué te preocupa.',
  },
  {
    id: 'datos',
    question: '¿Qué hacéis con los datos del formulario?',
    answer:
      'Los usamos para responder a tu solicitud. Solo recibirás comunicaciones comerciales si marcas esa casilla. Tienes el detalle en la política de privacidad.',
  },
];
