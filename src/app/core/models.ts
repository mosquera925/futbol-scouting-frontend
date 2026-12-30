
export interface AuthUser {
  id: string;
  _id?: string;
  name: string;
  email: string;
  role: 'admin' | 'scout' | 'evaluator' | 'player';
}

export interface Guardian {
  name?: string;
  relationship?: string;
  phone?: string;
  email?: string;
  consent?: boolean;
  consentDate?: string;
}

export interface MediaFile {
  _id?: string;
  url: string;
  type?: 'photo' | 'video';
  filename?: string;
  originalName?: string;
  uploadedAt?: string;
}

export interface Player {
  _id: string;

  // Información personal
  firstName: string;
  lastName: string;
  identification?: string;
  birthDate: string;
  age?: number;
  nationality?: string;
  phone?: string;
  email?: string;

  // Ubicación
  province?: string;
  city?: string;
  canton?: string;
  sector?: string;
  street?: string;
  secondaryStreet?: string;
  reference?: string;
  address?: string;

  // Fotografía y multimedia
  photo?: string;
  gallery?: MediaFile[];
  photos?: MediaFile[];
  videos?: MediaFile[];

  // Información deportiva
  position: string;
  dominantFoot?: string;
  heightCm?: number;
  weightKg?: number;
  currentClub?: string;
  category?: string;
  experienceYears?: number;

  // Registro
  registrationSource: 'online' | 'scout' | 'trial';
  status: string;
  notes?: string;

  // Representante
  guardian?: Guardian;

  // Scout responsable
  scout?: {
    _id?: string;
    name: string;
  };

  createdAt?: string;
  updatedAt?: string;
}

// ==========================================
// EVALUACIÓN DEPORTIVA
// ==========================================

export interface EvaluationScores {

  // Evaluación técnica
  technical: {
    control: number;
    reception: number;
    passing: number;
    dribbling: number;
    finishing: number;
    aerialGame: number;
  };

  // Evaluación física
  physical: {
    speed: number;
    endurance: number;
    strength: number;
    agility: number;
    coordination: number;
    power: number;
  };

  // Evaluación táctica
  tactical: {
    positioning: number;
    vision: number;
    decisions: number;
    anticipation: number;
    movements: number;
  };

  // Evaluación psicológica
  mental: {
    discipline: number;
    concentration: number;
    attitude: number;
    confidence: number;
  };

  // Evaluación social
  social: {
    communication: number;
    leadership: number;
    teamwork: number;
  };
}

// ==========================================
// PRUEBAS FÍSICAS
// ==========================================

export interface PhysicalTests {
  sprintTime?: number;
  enduranceResult?: number;
  jumpHeight?: number;
}

// ==========================================
// EVALUACIÓN COMPLETA DEL DEPORTISTA
// ==========================================

export interface Evaluation extends EvaluationScores {
  _id?: string;

  // Relaciones
  player: Player | string;
  evaluator?: AuthUser | string;

  // Datos de evaluación
  evaluationDate?: string;
  category?: string;
  position?: string;

  // Resultados complementarios
  physicalTests?: PhysicalTests;

  // Informe del evaluador
  strengths?: string;
  improvements?: string;
  comments?: string;

  // Recomendación final
  recommendation:
    | 'Seguimiento'
    | 'Preseleccionar'
    | 'Seleccionar'
    | 'No seleccionar';

  createdAt?: string;
  updatedAt?: string;
}

// ==========================================
// CONVOCATORIAS / PRUEBAS DE CAPTACIÓN
// ==========================================

export interface Trial {
  _id?: string;
  title: string;
  name?: string;
  description?: string;

  date: string;
  startDate?: string;
  endDate?: string;
  time?: string;

  location?: string;
  venue?: string;
  city?: string;
  province?: string;

  category?: string;
  ageCategory?: string;
  positions?: string[];

  capacity?: number;
  registeredPlayers?: number;

  status:
    | 'Programada'
    | 'Inscripciones abiertas'
    | 'Cerrada'
    | 'Realizada';

  players?: Player[] | string[];

  createdBy?: AuthUser | string;

  createdAt?: string;
  updatedAt?: string;
}

