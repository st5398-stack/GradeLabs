import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  LayoutDashboard, Users, FilePlus2, Zap, Table2, BookOpen, CheckSquare,
  BarChart3, Download, Database, Settings, LogOut, Sun, Moon, Globe,
  Plus, Minus, Search, Filter, Edit3, Trash2, Archive, RotateCcw,
  Check, X, AlertTriangle, CheckCircle2, Cloud, CloudOff, RefreshCw,
  ChevronRight, ChevronLeft, ChevronDown, ArrowRight, Upload, FileSpreadsheet,
  FileText, UserPlus, ClipboardPaste, Copy, Award, Sparkles, Shield,
  HelpCircle, Eye, Save, Undo2, Calendar, Clock, Sliders, GraduationCap,
  Menu, MoreVertical, ExternalLink, Info, Lock, Mail, KeyRound, UserCheck
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, RadarChart, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis, Radar, Legend
} from 'recharts';

import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth, onAuthStateChanged, signInWithPopup, GoogleAuthProvider,
  signInWithEmailAndPassword, createUserWithEmailAndPassword,
  sendPasswordResetEmail, sendEmailVerification, signOut, updateProfile
} from 'firebase/auth';
import {
  getFirestore, doc, setDoc, getDoc, deleteDoc, collection,
  onSnapshot, writeBatch
} from 'firebase/firestore';

/* ============================================================================
   1. BILINGUAL DICTIONARY (EN / ES) — 100% INTERFACE LOCALIZATION
============================================================================ */
const TRANSLATIONS = {
  en: {
    appName: 'GradeLab',
    slogan: 'Less grading. More teaching.',
    nav: {
      dashboard: 'Dashboard',
      groups: 'My Groups',
      examBuilder: 'Exam Builder',
      quickGrading: 'Quick Grading',
      bulkGrading: 'Bulk Grading',
      gradebook: 'Gradebook',
      rubrics: 'Assessment Rubrics',
      analytics: 'Analytics',
      reports: 'Reports & Export',
      data: 'Data Management',
      settings: 'Settings',
      studentProfile: 'Student Profile',
    },
    auth: {
      welcome: 'Welcome to GradeLab',
      subtitle: 'Fast, accurate exam grading and academic management built for educators.',
      signInGoogle: 'Continue with Google',
      email: 'Email address',
      password: 'Password',
      displayName: 'Full Name (Teacher)',
      signIn: 'Sign In',
      createAccount: 'Create Account',
      forgotPassword: 'Forgot password?',
      resetSent: 'Password reset link sent to your email.',
      noAccount: "Don't have an account?",
      hasAccount: 'Already have an account?',
      demoMode: 'Explore Demo Mode',
      demoDesc: 'Try GradeLab instantly with sample ESL groups & exams (isolated from real accounts).',
      unverifiedEmail: 'Email not verified yet.',
      resendVerification: 'Resend verification email',
      verificationSent: 'Verification email sent!',
      signOut: 'Sign Out',
      pendingSyncWarning: 'You have unsaved changes waiting to sync. Are you sure you want to sign out?',
      demoBanner: 'DEMO MODE — Exploring with sample data. Sign in with Firebase to sync your real classes across devices.',
      exitDemo: 'Exit Demo & Sign In',
    },
    sync: {
      saved: 'All changes saved',
      saving: 'Saving...',
      synced: 'Synced',
      offline: 'Offline',
      pending: 'Pending sync',
      error: 'Sync error',
      localOnly: 'Local / Demo Session',
    },
    dashboard: {
      title: 'Academic Overview',
      subtitle: 'Real-time summary of your groups, assessments, and grading progress.',
      activeGroups: 'Active Groups',
      totalStudents: 'Total Students',
      averageGrade: 'Average Grade',
      pendingAssessments: 'Pending Grades',
      passRate: 'Pass Rate',
      studentsGraded: 'Assessments Graded',
      currentAssessments: 'Current Assessments',
      studentsGradedOf: 'of',
      studentsGradedSuffix: 'students graded',
      completed: 'completed',
      quickActions: 'Quick Actions',
      createGroup: 'Create Group',
      addStudents: 'Add Students',
      createExam: 'Create Exam',
      startGrading: 'Start Grading',
      openGradebook: 'Open Gradebook',
      createRubric: 'Create Rubric',
      exportResults: 'Export Results',
      overallPerformance: 'Group Average Comparison',
      averageBySkill: 'Average Performance by Skill (%)',
      gradeDistribution: 'Grade Distribution',
      recentActivity: 'Recent Activity',
      emptyTitle: 'Ready to streamline your grading?',
      emptyDesc: 'Create your first group, paste your student roster in seconds, and build an exam to begin.',
      noAssessments: 'No assessments created yet. Build an exam or add a gradebook activity.',
    },
    groups: {
      title: 'My Groups',
      subtitle: 'Manage your classes, English levels, student rosters, and grading weights.',
      newGroup: 'New Group',
      editGroup: 'Edit Group',
      searchPlaceholder: 'Search groups by name, level, or schedule...',
      allPeriods: 'All Periods',
      activeTab: 'Active Groups',
      archivedTab: 'Archived Groups',
      groupName: 'Group Name',
      level: 'English Level',
      customLevel: 'Custom Level Name',
      period: 'Academic Period',
      schedule: 'Schedule (e.g., Mon/Wed 9:00 - 10:30)',
      description: 'Description (Optional)',
      color: 'Group Accent Color',
      studentsCount: 'Students',
      examsCount: 'Assessments',
      avgScore: 'Group Avg',
      manageRoster: 'Manage Students',
      gradingWeights: 'Grading System',
      archive: 'Archive Group',
      unarchive: 'Restore Group',
      delete: 'Delete Group',
      deleteWarning: 'This will permanently delete the group, all enrolled students in this group, and their associated exam/activity grades. Archived groups preserve everything safely.',
      saveGroup: 'Save Group',
    },
    students: {
      title: 'Student Roster',
      addIndividual: 'Add Individual Student',
      pasteList: 'Paste Student List',
      importFile: 'Import Excel / CSV',
      fullName: 'Full Name',
      studentId: 'Student ID (Optional)',
      listNumber: 'List #',
      status: 'Status',
      active: 'Active',
      inactive: 'Inactive',
      observations: 'Observations / Notes (Optional)',
      searchStudents: 'Search student by name or ID...',
      pasteModalTitle: 'Paste Student List — Bulk Add',
      pasteModalDesc: 'Paste names copied directly from Excel, Google Sheets, Word, PDF, or numbered/bulleted lists. Accents, ñ, and compound names are preserved.',
      pastePlaceholder: 'Alex Martinez Garcia\nSophie Hernandez Lopez\nLucas Rodriguez Flores\nMia Garcia Torres\nDaniel Ramirez Sanchez\nEmma Gonzalez Perez',
      detected: 'students detected',
      readyToAdd: 'ready to add',
      possibleDuplicates: 'possible duplicates',
      keepOrder: 'Keep Original Order',
      sortAlpha: 'Sort Alphabetically',
      clearList: 'Clear List',
      duplicateBadge: 'Possible Duplicate',
      readyBadge: 'Ready',
      addStudentsBtn: 'Add {count} Students',
      importModalTitle: 'Import Students from Excel (.xlsx) or CSV',
      selectFile: 'Choose .xlsx or .csv file',
      nameColumn: 'Full Name Column (Required)',
      idColumn: 'Student ID Column (Optional)',
      importBtn: 'Import {count} Students',
      noStudents: 'No students in this group yet. Use "Paste Student List" to add an entire class in seconds.',
      viewProfile: 'Academic Profile',
    },
    exams: {
      title: 'Exam Builder',
      subtitle: 'Design multi-section exams with automatic answer-to-score conversion and rubric scaling.',
      newExam: 'New Exam',
      editExam: 'Edit Exam',
      savedExams: 'Saved Exams',
      templates: 'Exam Templates',
      examName: 'Exam Name',
      assignedGroup: 'Assigned Group',
      date: 'Exam Date',
      unit: 'Unit / Module',
      period: 'Academic Period',
      maxGrade: 'Maximum Grade',
      passingGrade: 'Passing Grade',
      decimals: 'Decimal Places',
      description: 'Instructions / Description (Optional)',
      sections: 'Exam Sections & Subsections',
      addSection: 'Add Section',
      addSubsection: 'Add Subsection',
      sectionName: 'Section Name (e.g., Listening)',
      assessmentType: 'Evaluation Type',
      typeCorrect: 'Correct Answers (Auto-calculated)',
      typeManual: 'Manual Score',
      typeRubric: 'Rubric Assessment (Scaled)',
      totalQuestions: 'Questions',
      maxScore: 'Max Points',
      selectRubric: 'Select Rubric',
      totalSectionSum: 'Total Section Points',
      sumMismatch: 'Section sum ({sum}) must equal Maximum Grade ({max}).',
      sumMatch: 'Section weights balanced ({sum} / {max}).',
      saveExam: 'Save Exam',
      saveTemplate: 'Save as Template',
      duplicate: 'Duplicate',
      assignOtherGroup: 'Assign to Another Group',
      gradeNow: 'Grade Exam',
      editWarningWithGrades: 'Warning: This exam already has recorded student grades. Changing section questions or max points will recalculate existing scores.',
    },
    grading: {
      quickTitle: 'Quick Grading',
      quickSubtitle: 'Enter correct answers from printed exams. Scores calculate and sync automatically.',
      selectExam: 'Select Exam',
      selectGroup: 'Select Group',
      finalGrade: 'FINAL GRADE',
      correctOf: 'correct out of',
      points: 'points',
      allCorrect: 'All Correct',
      zero: 'Zero',
      prevStudent: 'Previous',
      saveNext: 'Save & Next Student',
      skipStudent: 'Skip',
      markAbsent: 'Mark Absent',
      markExcused: 'Mark Excused',
      saveExit: 'Save & Exit',
      undo: 'Undo Last Change',
      pendingStatus: 'Pending',
      absentStatus: 'Absent',
      excusedStatus: 'Excused',
      gradedStatus: 'Graded',
      incompleteWarning: 'Some sections are still empty (Pending). Save as partial draft anyway?',
      shortcutsHint: 'Shortcuts: Tab = Next section • Enter = Save & Next Student',
      bulkTitle: 'Bulk Grading',
      bulkSubtitle: 'Spreadsheet-style rapid entry. Paste columns directly from Excel or edit inline.',
      showModeRaw: 'Showing: Raw Correct Answers / Inputs',
      showModePoints: 'Showing: Calculated Section Points',
      toggleViewMode: 'Switch View (Answers / Points)',
      pasteExcelHint: 'Tip: Click any cell and paste (Ctrl+V / Cmd+V) a column or grid from Excel.',
      pastePreviewTitle: 'Confirm Spreadsheet Paste',
      pastePreviewDesc: 'Review parsed values before updating student grades:',
      applyPaste: 'Apply Pasted Grades',
    },
    gradebook: {
      title: 'Gradebook & Final Grade Calculator',
      subtitle: 'Comprehensive academic ledger with weighted categories and status policies.',
      newActivity: 'New Activity',
      activityName: 'Activity Name',
      category: 'Category',
      maxPoints: 'Max Points',
      allCategories: 'All Categories',
      weightedFinal: 'Weighted Final',
      provisional: 'Provisional',
      complete: 'Complete',
      configureWeights: 'Configure Weights & Policies',
      weightSum: 'Total Weight',
      intraWeightMode: 'Intra-Category Calculation',
      equalWeight: 'Equal weight per activity',
      byPointsWeight: 'Weighted by max points',
      absentPolicy: 'Absent Policy',
      missingPolicy: 'Missing Policy',
      excusedPolicy: 'Excused Policy',
      policyExclude: 'Exclude from average',
      policyZero: 'Count as 0',
      commentPlaceholder: 'Add teacher observation...',
    },
    rubrics: {
      title: 'Assessment Rubrics',
      subtitle: 'Create analytic rubrics for Writing, Speaking, and Projects with proportional exam scaling.',
      newRubric: 'Create Rubric',
      rubricName: 'Rubric Name',
      rubricCategory: 'Skill / Category',
      criteria: 'Evaluation Criteria',
      addCriterion: 'Add Criterion',
      addLevel: 'Add Level',
      totalRubricPoints: 'Total Rubric Score',
      gradeStudent: 'Evaluate Students',
      feedback: 'Individual Feedback',
      exportPdf: 'Export Rubric PDF',
      saveRubric: 'Save Rubric',
    },
    analytics: {
      title: 'Academic Analytics',
      subtitle: 'Deterministic statistical insights calculated exclusively from your recorded grades.',
      mean: 'Mean (Average)',
      median: 'Median',
      mode: 'Mode',
      stdDev: 'Std. Deviation',
      variance: 'Variance',
      range: 'Range',
      highest: 'Highest Grade',
      lowest: 'Lowest Grade',
      passRate: 'Pass Rate',
      failRate: 'Fail Rate',
      sampleMode: 'Sample (n - 1)',
      populationMode: 'Population (N)',
      highestSkill: 'Highest Performing Section',
      lowestSkill: 'Lowest Performing Section',
      sectionBreakdown: 'Exam Section Mastery (%)',
      categoryBreakdown: 'Average by Category (%)',
      insufficientData: 'Record at least one graded assessment to unlock statistical analysis.',
    },
    reports: {
      title: 'Reports & Export',
      subtitle: 'Generate real, downloadable Excel workbooks, print-ready PDF reports, and safe CSV files.',
      excelSection: 'Excel Workbook (.xlsx)',
      excelDesc: 'Multi-sheet workbook with numeric grades, formulas-safe values, and distinct status codes.',
      pdfSection: 'Print-Ready PDF Reports',
      pdfDesc: 'Clean formatted tables with institutional header, statistics summary, and page numbers.',
      csvSection: 'Universal CSV (.csv)',
      csvDesc: 'UTF-8 with BOM (preserves accents & ñ) and spreadsheet formula-injection protection.',
      reportType: 'Report Type',
      groupReport: 'Complete Group Report',
      examReport: 'Exam Results & Section Breakdown',
      finalReport: 'Final Weighted Grades Report',
      statsReport: 'Academic Statistics Summary',
      studentReport: 'Individual Student Report',
      downloadExcel: 'Download Excel (.xlsx)',
      downloadPdf: 'Download PDF Report',
      downloadCsv: 'Download CSV (.csv)',
    },
    data: {
      title: 'Data Management & Privacy',
      subtitle: 'Create versioned JSON backups, restore records, and review privacy safeguards.',
      createBackup: 'Generate JSON Backup',
      downloadBackup: 'Download Backup File',
      restoreBackup: 'Restore from Backup',
      mergeMode: 'Merge with existing data',
      replaceMode: 'Replace all existing data',
      deleteAll: 'Delete All Academic Data',
      deleteAllConfirm: 'Type DELETE to permanently erase all your groups, students, exams, and grades.',
      privacyTitle: 'Privacy & Data Security Architecture',
      privacyPoints: [
        'Strict Account Isolation: Every record is scoped under your unique Firebase Authentication UID.',
        'Zero AI / Third-Party Telemetry: Student names and grades are never sent to external AI models or ad trackers.',
        'Minimal Data Principle: Only student names, optional IDs, and academic scores are stored.',
        'Full Portability: Export all records anytime in JSON, Excel (.xlsx), CSV, or PDF formats.',
      ],
    },
    settings: {
      title: 'Workspace Settings',
      subtitle: 'Customize your institutional details, default grading scale, rounding rules, and cloud connection.',
      teacherName: 'Teacher Name',
      schoolName: 'Institution / School Name',
      language: 'Interface Language',
      theme: 'Color Theme',
      light: 'Light Mode',
      dark: 'Dark Mode',
      defaultMaxGrade: 'Default Max Grade',
      defaultPassGrade: 'Default Passing Grade',
      defaultDecimals: 'Decimal Places',
      roundingRule: 'Rounding Rule',
      roundStandard: 'Standard Half-Up (8.55 → 8.6)',
      roundFloor: 'Truncate / Floor (8.59 → 8.5)',
      roundCeil: 'Round Up / Ceil (8.51 → 8.6)',
      periodsTitle: 'Academic Periods',
      categoriesTitle: 'Assessment Categories',
      firebaseConfigTitle: 'Cloud Synchronization Status',
      firebaseConfigDesc: 'GradeLab is permanently connected to your Cloud Firestore academic workspace.',
      saveSettings: 'Save Preferences',
    },
    common: {
      save: 'Save',
      cancel: 'Cancel',
      close: 'Close',
      edit: 'Edit',
      delete: 'Delete',
      confirm: 'Confirm',
      actions: 'Actions',
      all: 'All',
      none: 'None',
      loading: 'Loading...',
      noData: 'No data available',
      pass: 'Pass',
      fail: 'Fail',
    }
  },
  es: {
    appName: 'GradeLab',
    slogan: 'Menos calificación. Más enseñanza.',
    nav: {
      dashboard: 'Panel Principal',
      groups: 'Mis Grupos',
      examBuilder: 'Creador de Exámenes',
      quickGrading: 'Calificación Rápida',
      bulkGrading: 'Calificación Masiva',
      gradebook: 'Registro Académico',
      rubrics: 'Rúbricas',
      analytics: 'Estadísticas',
      reports: 'Reportes y Exportación',
      data: 'Respaldos y Datos',
      settings: 'Configuración',
      studentProfile: 'Perfil del Estudiante',
    },
    auth: {
      welcome: 'Bienvenido a GradeLab',
      subtitle: 'Calificación rápida de exámenes y gestión académica diseñada para docentes.',
      signInGoogle: 'Continuar con Google',
      email: 'Correo electrónico',
      password: 'Contraseña',
      displayName: 'Nombre completo (Docente)',
      signIn: 'Iniciar Sesión',
      createAccount: 'Crear Cuenta',
      forgotPassword: '¿Olvidaste tu contraseña?',
      resetSent: 'Enlace de recuperación enviado a tu correo.',
      noAccount: '¿Aún no tienes cuenta?',
      hasAccount: '¿Ya tienes una cuenta?',
      demoMode: 'Explorar Modo Demo',
      demoDesc: 'Prueba GradeLab al instante con grupos y exámenes de ejemplo (aislado de cuentas reales).',
      unverifiedEmail: 'Correo electrónico aún no verificado.',
      resendVerification: 'Reenviar correo de verificación',
      verificationSent: '¡Correo de verificación enviado!',
      signOut: 'Cerrar Sesión',
      pendingSyncWarning: 'Tienes cambios pendientes por sincronizar. ¿Seguro que deseas cerrar sesión?',
      demoBanner: 'MODO DEMO — Explorando con datos de muestra. Inicia sesión con Firebase para sincronizar tus grupos reales.',
      exitDemo: 'Salir de Demo e Iniciar Sesión',
    },
    sync: {
      saved: 'Todos los cambios guardados',
      saving: 'Guardando...',
      synced: 'Sincronizado',
      offline: 'Sin conexión',
      pending: 'Sincronización pendiente',
      error: 'Error de sincronización',
      localOnly: 'Sesión Local / Demo',
    },
    dashboard: {
      title: 'Resumen Académico',
      subtitle: 'Indicadores en tiempo real de tus grupos, evaluaciones y avance de calificación.',
      activeGroups: 'Grupos Activos',
      totalStudents: 'Total de Estudiantes',
      averageGrade: 'Promedio General',
      pendingAssessments: 'Calificaciones Pendientes',
      passRate: 'Tasa de Aprobación',
      studentsGraded: 'Evaluaciones Calificadas',
      currentAssessments: 'Evaluaciones Recientes',
      studentsGradedOf: 'de',
      studentsGradedSuffix: 'estudiantes calificados',
      completed: 'completado',
      quickActions: 'Accesos Rápidos',
      createGroup: 'Crear Grupo',
      addStudents: 'Agregar Estudiantes',
      createExam: 'Crear Examen',
      startGrading: 'Iniciar Calificación',
      openGradebook: 'Abrir Registro',
      createRubric: 'Crear Rúbrica',
      exportResults: 'Exportar Resultados',
      overallPerformance: 'Comparativa de Promedio por Grupo',
      averageBySkill: 'Rendimiento Promedio por Habilidad (%)',
      gradeDistribution: 'Distribución de Calificaciones',
      recentActivity: 'Actividad Reciente',
      emptyTitle: '¿Listo para ahorrar horas calificando?',
      emptyDesc: 'Crea tu primer grupo, pega tu lista de estudiantes en segundos y diseña un examen.',
      noAssessments: 'Aún no hay evaluaciones. Crea un examen o agrega una actividad en el Registro.',
    },
    groups: {
      title: 'Mis Grupos',
      subtitle: 'Administra tus clases, niveles de inglés, listas de estudiantes y ponderaciones.',
      newGroup: 'Nuevo Grupo',
      editGroup: 'Editar Grupo',
      searchPlaceholder: 'Buscar grupos por nombre, nivel o horario...',
      allPeriods: 'Todos los Periodos',
      activeTab: 'Grupos Activos',
      archivedTab: 'Grupos Archivados',
      groupName: 'Nombre del Grupo',
      level: 'Nivel de Inglés',
      customLevel: 'Nombre de Nivel Personalizado',
      period: 'Periodo Académico',
      schedule: 'Horario (ej. Lun/Mié 9:00 - 10:30)',
      description: 'Descripción (Opcional)',
      color: 'Color del Grupo',
      studentsCount: 'Estudiantes',
      examsCount: 'Evaluaciones',
      avgScore: 'Promedio',
      manageRoster: 'Administrar Estudiantes',
      gradingWeights: 'Sistema de Evaluación',
      archive: 'Archivar Grupo',
      unarchive: 'Restaurar Grupo',
      delete: 'Eliminar Grupo',
      deleteWarning: 'Se eliminará permanentemente el grupo, todos los estudiantes inscritos en él y sus calificaciones asociadas. Archivar conserva todo el historial de forma segura.',
      saveGroup: 'Guardar Grupo',
    },
    students: {
      title: 'Lista de Estudiantes',
      addIndividual: 'Agregar Estudiante Individual',
      pasteList: 'Pegar Lista de Estudiantes',
      importFile: 'Importar Excel / CSV',
      fullName: 'Nombre Completo',
      studentId: 'Matrícula / ID (Opcional)',
      listNumber: 'N.º Lista',
      status: 'Estado',
      active: 'Activo',
      inactive: 'Inactivo',
      observations: 'Observaciones / Notas (Opcional)',
      searchStudents: 'Buscar estudiante por nombre o matrícula...',
      pasteModalTitle: 'Pegar Lista de Estudiantes — Registro Masivo',
      pasteModalDesc: 'Pega nombres copiados desde Excel, Google Sheets, Word, PDF o listas numeradas. Se conservan acentos, la letra ñ y nombres compuestos.',
      pastePlaceholder: 'Alex Martinez Garcia\nSophie Hernandez Lopez\nLucas Rodriguez Flores\nMia Garcia Torres\nDaniel Ramirez Sanchez\nEmma Gonzalez Perez',
      detected: 'estudiantes detectados',
      readyToAdd: 'listos para agregar',
      possibleDuplicates: 'posibles duplicados',
      keepOrder: 'Mantener Orden Original',
      sortAlpha: 'Ordenar Alfabéticamente',
      clearList: 'Limpiar Lista',
      duplicateBadge: 'Posible Duplicado',
      readyBadge: 'Listo',
      addStudentsBtn: 'Agregar {count} Estudiantes',
      importModalTitle: 'Importar Estudiantes desde Excel (.xlsx) o CSV',
      selectFile: 'Seleccionar archivo .xlsx o .csv',
      nameColumn: 'Columna de Nombre Completo (Obligatoria)',
      idColumn: 'Columna de Matrícula / ID (Opcional)',
      importBtn: 'Importar {count} Estudiantes',
      noStudents: 'Aún no hay estudiantes en este grupo. Usa "Pegar Lista de Estudiantes" para registrar todo el grupo en segundos.',
      viewProfile: 'Perfil Académico',
    },
    exams: {
      title: 'Creador de Exámenes',
      subtitle: 'Diseña exámenes por secciones con conversión automática de aciertos y escala de rúbricas.',
      newExam: 'Nuevo Examen',
      editExam: 'Editar Examen',
      savedExams: 'Exámenes Guardados',
      templates: 'Plantillas',
      examName: 'Nombre del Examen',
      assignedGroup: 'Grupo Asignado',
      date: 'Fecha del Examen',
      unit: 'Unidad / Módulo',
      period: 'Periodo Académico',
      maxGrade: 'Calificación Máxima',
      passingGrade: 'Calificación Aprobatoria',
      decimals: 'Decimales',
      description: 'Instrucciones / Descripción (Opcional)',
      sections: 'Secciones y Subsecciones del Examen',
      addSection: 'Agregar Sección',
      addSubsection: 'Agregar Subsección',
      sectionName: 'Nombre de Sección (ej. Listening)',
      assessmentType: 'Tipo de Evaluación',
      typeCorrect: 'Respuestas Correctas (Cálculo automático)',
      typeManual: 'Puntuación Manual',
      typeRubric: 'Evaluación con Rúbrica (Proporcional)',
      totalQuestions: 'Reactivos',
      maxScore: 'Valor Máximo',
      selectRubric: 'Seleccionar Rúbrica',
      totalSectionSum: 'Suma de Secciones',
      sumMismatch: 'La suma de secciones ({sum}) debe coincidir con la Calificación Máxima ({max}).',
      sumMatch: 'Ponderación de secciones correcta ({sum} / {max}).',
      saveExam: 'Guardar Examen',
      saveTemplate: 'Guardar como Plantilla',
      duplicate: 'Duplicar',
      assignOtherGroup: 'Asignar a Otro Grupo',
      gradeNow: 'Calificar Examen',
      editWarningWithGrades: 'Advertencia: Este examen ya tiene calificaciones registradas. Modificar reactivos o puntuaciones recalculará los resultados.',
    },
    grading: {
      quickTitle: 'Calificación Rápida',
      quickSubtitle: 'Introduce los aciertos de los exámenes impresos. Las puntuaciones se calculan y sincronizan al instante.',
      selectExam: 'Seleccionar Examen',
      selectGroup: 'Seleccionar Grupo',
      finalGrade: 'CALIFICACIÓN FINAL',
      correctOf: 'aciertos de',
      points: 'puntos',
      allCorrect: 'Todos Correctos',
      zero: 'Cero',
      prevStudent: 'Anterior',
      saveNext: 'Guardar y Siguiente',
      skipStudent: 'Omitir',
      markAbsent: 'Marcar Ausente',
      markExcused: 'Marcar Justificado',
      saveExit: 'Guardar y Salir',
      undo: 'Deshacer Último Cambio',
      pendingStatus: 'Pendiente',
      absentStatus: 'Ausente',
      excusedStatus: 'Justificado',
      gradedStatus: 'Calificado',
      incompleteWarning: 'Algunas secciones siguen vacías (Pendiente). ¿Guardar como borrador incompleto?',
      shortcutsHint: 'Atajos: Tab = Siguiente sección • Enter = Guardar y Siguiente',
      bulkTitle: 'Calificación Masiva',
      bulkSubtitle: 'Tabla editable estilo Excel. Pega columnas directamente o edita cada celda.',
      showModeRaw: 'Mostrando: Aciertos / Entradas Directas',
      showModePoints: 'Mostrando: Puntuaciones Calculadas',
      toggleViewMode: 'Alternar Vista (Aciertos / Puntos)',
      pasteExcelHint: 'Consejo: Haz clic en una celda y pega (Ctrl+V / Cmd+V) una columna o rango desde Excel.',
      pastePreviewTitle: 'Confirmar Pegado desde Hoja de Cálculo',
      pastePreviewDesc: 'Revisa los valores detectados antes de actualizar las calificaciones:',
      applyPaste: 'Aplicar Calificaciones',
    },
    gradebook: {
      title: 'Registro Académico y Calculadora Final',
      subtitle: 'Libro de calificaciones completo con categorías ponderadas y políticas de asistencia.',
      newActivity: 'Nueva Actividad',
      activityName: 'Nombre de la Actividad',
      category: 'Categoría',
      maxPoints: 'Puntuación Máxima',
      allCategories: 'Todas las Categorías',
      weightedFinal: 'Final Ponderada',
      provisional: 'Provisional',
      complete: 'Completa',
      configureWeights: 'Configurar Ponderaciones y Políticas',
      weightSum: 'Suma de Porcentajes',
      intraWeightMode: 'Cálculo Dentro de Cada Categoría',
      equalWeight: 'Mismo peso por actividad',
      byPointsWeight: 'Ponderado por puntuación máxima',
      absentPolicy: 'Política de Ausencias',
      missingPolicy: 'Política de No Entregadas',
      excusedPolicy: 'Política de Justificadas',
      policyExclude: 'Excluir del promedio',
      policyZero: 'Contar como 0',
      commentPlaceholder: 'Agregar comentario docente...',
    },
    rubrics: {
      title: 'Rúbricas de Evaluación',
      subtitle: 'Crea rúbricas analíticas para Writing, Speaking y Proyectos con conversión proporcional.',
      newRubric: 'Crear Rúbrica',
      rubricName: 'Nombre de la Rúbrica',
      rubricCategory: 'Habilidad / Categoría',
      criteria: 'Criterios de Evaluación',
      addCriterion: 'Agregar Criterio',
      addLevel: 'Agregar Nivel',
      totalRubricPoints: 'Puntuación Total de Rúbrica',
      gradeStudent: 'Evaluar Estudiantes',
      feedback: 'Retroalimentación Individual',
      exportPdf: 'Exportar Rúbrica PDF',
      saveRubric: 'Guardar Rúbrica',
    },
    analytics: {
      title: 'Estadísticas Académicas',
      subtitle: 'Análisis estadístico determinista basado exclusivamente en tus calificaciones reales.',
      mean: 'Media (Promedio)',
      median: 'Mediana',
      mode: 'Moda',
      stdDev: 'Desv. Estándar',
      variance: 'Varianza',
      range: 'Rango',
      highest: 'Calificación Más Alta',
      lowest: 'Calificación Más Baja',
      passRate: 'Porcentaje de Aprobación',
      failRate: 'Porcentaje de Reprobación',
      sampleMode: 'Muestral (n - 1)',
      populationMode: 'Poblacional (N)',
      highestSkill: 'Sección con Mayor Rendimiento',
      lowestSkill: 'Sección con Menor Rendimiento',
      sectionBreakdown: 'Dominio por Sección del Examen (%)',
      categoryBreakdown: 'Promedio por Categoría (%)',
      insufficientData: 'Registra al menos una evaluación calificada para visualizar las estadísticas.',
    },
    reports: {
      title: 'Reportes y Exportación',
      subtitle: 'Genera archivos Excel descargables, reportes PDF listos para imprimir y CSV seguros.',
      excelSection: 'Libro de Excel (.xlsx)',
      excelDesc: 'Archivo multi-hoja con calificaciones numéricas reales y distinción entre pendientes y ceros.',
      pdfSection: 'Reportes PDF Listos para Imprimir',
      pdfDesc: 'Tablas adaptadas a página con encabezado institucional, estadísticas y paginación.',
      csvSection: 'Archivo CSV Universal (.csv)',
      csvDesc: 'UTF-8 con BOM (conserva acentos y ñ) y protección contra inyección de fórmulas.',
      reportType: 'Tipo de Reporte',
      groupReport: 'Reporte Completo del Grupo',
      examReport: 'Resultados de Examen por Sección',
      finalReport: 'Reporte de Calificaciones Finales',
      statsReport: 'Resumen Estadístico Académico',
      studentReport: 'Reporte Individual de Estudiante',
      downloadExcel: 'Descargar Excel (.xlsx)',
      downloadPdf: 'Descargar Reporte PDF',
      downloadCsv: 'Descargar CSV (.csv)',
    },
    data: {
      title: 'Respaldos y Privacidad',
      subtitle: 'Crea respaldos JSON versionados, restaura registros y consulta las medidas de seguridad.',
      createBackup: 'Generar Respaldo JSON',
      downloadBackup: 'Descargar Archivo de Respaldo',
      restoreBackup: 'Restaurar desde Respaldo',
      mergeMode: 'Combinar con datos existentes',
      replaceMode: 'Reemplazar todos los datos actuales',
      deleteAll: 'Eliminar Todos los Datos Académicos',
      deleteAllConfirm: 'Escribe DELETE para borrar permanentemente todos tus grupos, estudiantes, exámenes y calificaciones.',
      privacyTitle: 'Arquitectura de Privacidad y Seguridad',
      privacyPoints: [
        'Aislamiento Estricto por Cuenta: Cada registro se almacena bajo tu UID único de Firebase Authentication.',
        'Cero Telemetría ni IA Externa: Los nombres y calificaciones nunca se envían a modelos de IA ni rastreadores.',
        'Principio de Datos Mínimos: Solo se solicitan nombres, matrícula opcional y calificaciones académicas.',
        'Portabilidad Total: Exporta tus datos en cualquier momento en formato JSON, Excel (.xlsx), CSV o PDF.',
      ],
    },
    settings: {
      title: 'Configuración del Espacio',
      subtitle: 'Personaliza datos institucionales, escala predeterminada, redondeo y conexión en la nube.',
      teacherName: 'Nombre del Docente',
      schoolName: 'Institución / Escuela',
      language: 'Idioma de la Interfaz',
      theme: 'Tema Visual',
      light: 'Modo Claro',
      dark: 'Modo Oscuro',
      defaultMaxGrade: 'Calificación Máxima Predeterminada',
      defaultPassGrade: 'Calificación Aprobatoria',
      defaultDecimals: 'Decimales',
      roundingRule: 'Regla de Redondeo',
      roundStandard: 'Estándar (8.55 → 8.6)',
      roundFloor: 'Truncar hacia abajo (8.59 → 8.5)',
      roundCeil: 'Redondear hacia arriba (8.51 → 8.6)',
      periodsTitle: 'Periodos Académicos',
      categoriesTitle: 'Categorías de Evaluación',
      firebaseConfigTitle: 'Estado de Sincronización en la Nube',
      firebaseConfigDesc: 'GradeLab está conectado permanentemente a tu espacio académico en Cloud Firestore.',
      saveSettings: 'Guardar Preferencias',
    },
    common: {
      save: 'Guardar',
      cancel: 'Cancelar',
      close: 'Cerrar',
      edit: 'Editar',
      delete: 'Eliminar',
      confirm: 'Confirmar',
      actions: 'Acciones',
      all: 'Todos',
      none: 'Ninguno',
      loading: 'Cargando...',
      noData: 'Sin datos disponibles',
      pass: 'Aprobado',
      fail: 'No aprobado',
    }
  }
};

/* ============================================================================
   4. PERMANENT FIREBASE SINGLETON INSTANCE (PROJECT: gradelab-a8548)
============================================================================ */
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyBVe2BDFhb9awl4Yzq-QEjbLjGVRODsNkM",
  authDomain: "gradelab-a8548.firebaseapp.com",
  projectId: "gradelab-a8548",
  storageBucket: "gradelab-a8548.firebasestorage.app",
  messagingSenderId: "212727021218",
  appId: "1:212727021218:web:cf066037d0e5d9feb721fb"
};

let firebaseSingleton = { app: null, auth: null, db: null, error: null, errorCode: null };

try {
  const existingApp = getApps().find((a) => a.name === 'gradelab-primary');
  const app = existingApp || initializeApp(FIREBASE_CONFIG, 'gradelab-primary');
  const auth = getAuth(app);
  const db = getFirestore(app);

  // Use the SDK default memory cache; do not persist private academic records to disk by default.

  firebaseSingleton = { app, auth, db, error: null, errorCode: null };
} catch (err) {
  firebaseSingleton = {
    app: null,
    auth: null,
    db: null,
    errorCode: err?.code || 'firebase/init-error',
    error: err?.message || String(err),
  };
}

/* ============================================================================
   5. MAIN APPLICATION COMPONENT
============================================================================ */
export default function App() {
  // --- Theme & Language ---
  const [lang, setLang] = useState(() => localStorage.getItem('gradelab_lang') || 'en');
  const [theme, setTheme] = useState(() => localStorage.getItem('gradelab_theme') || 'light');
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  useEffect(() => {
    localStorage.setItem('gradelab_lang', lang);
  }, [lang]);

  useEffect(() => {
    localStorage.setItem('gradelab_theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  // --- Firebase State ---
  const fbServices = firebaseSingleton;
  const [firestoreError, setFirestoreError] = useState(null);
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(Boolean(firebaseSingleton.auth));
  const [isDemoMode, setIsDemoMode] = useState(false);

  // Listen to Firebase Auth state and automatically recover existing teacher session
  useEffect(() => {
    if (!fbServices.auth) {
      setAuthLoading(false);
      return;
    }
    const unsub = onAuthStateChanged(fbServices.auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) setIsDemoMode(false);
      setAuthLoading(false);
    });
    return () => unsub();
  }, [fbServices.auth]);

  // --- Core Academic Data Store (Single Source of Truth) ---
  const [groups, setGroups] = useState([]);
  const [students, setStudents] = useState([]);
  const [exams, setExams] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [rubrics, setRubrics] = useState([]);
  const [examGrades, setExamGrades] = useState({});
  const [activities, setActivities] = useState([]);
  const [activityGrades, setActivityGrades] = useState({});
  const [settings, setSettings] = useState({
    teacherName: '',
    schoolName: '',
    language: lang,
    theme: theme,
    defaultMaxGrade: 10,
    defaultPassGrade: 6,
    defaultDecimals: 2,
    roundingRule: 'standard',
    periods: ['2026-A', '2026-B', '2027-A'],
    categories: ['Exams', 'Homework', 'Projects', 'Classwork', 'Participation', 'Speaking', 'Writing', 'Quizzes'],
  });

  // --- Sync Status & Offline Detection ---
  const [syncStatus, setSyncStatus] = useState('saved'); // 'saved' | 'saving' | 'synced' | 'offline' | 'pending' | 'error'
  const [isOnline, setIsOnline] = useState(() => typeof navigator !== 'undefined' ? navigator.onLine : true);
  const pendingWritesRef = useRef(new Map());
  const flushTimerRef = useRef(null);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      if (pendingWritesRef.current.size > 0) flushPendingWrites();
      else setSyncStatus('synced');
    };
    const handleOffline = () => {
      setIsOnline(false);
      setSyncStatus('offline');
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Load Demo Data when entering Demo Mode
  const enterDemoMode = useCallback(() => {
    const demo = createDemoDataset();
    setGroups(demo.groups);
    setStudents(demo.students);
    setExams(demo.exams);
    setTemplates(demo.templates);
    setRubrics(demo.rubrics);
    setExamGrades(demo.examGrades);
    setActivities(demo.activities);
    setActivityGrades(demo.activityGrades);
    setSettings(prev => ({ ...prev, ...demo.settings }));
    setIsDemoMode(true);
    setSyncStatus('saved');
  }, []);

  // Real-time Firestore Subscription for Authenticated Teacher (users/{uid}/...)
  useEffect(() => {
    if (!user || !fbServices.db || isDemoMode) return;
    const db = fbServices.db;
    const uid = user.uid;
    setFirestoreError(null);

    const handleSnapshotError = (err) => {
      setSyncStatus('error');
      setFirestoreError({
        code: err?.code || 'firestore/error',
        message: err?.message || 'Error accessing Cloud Firestore.',
      });
    };

    const unsubs = [
      onSnapshot(collection(db, `users/${uid}/groups`), (snap) => {
        setFirestoreError(null);
        setGroups(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      }, handleSnapshotError),
      onSnapshot(collection(db, `users/${uid}/students`), (snap) => {
        setStudents(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      }, handleSnapshotError),
      onSnapshot(collection(db, `users/${uid}/exams`), (snap) => {
        setExams(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      }, handleSnapshotError),
      onSnapshot(collection(db, `users/${uid}/templates`), (snap) => {
        setTemplates(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      }, handleSnapshotError),
      onSnapshot(collection(db, `users/${uid}/rubrics`), (snap) => {
        setRubrics(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      }, handleSnapshotError),
      onSnapshot(collection(db, `users/${uid}/examGrades`), (snap) => {
        const map = {};
        snap.docs.forEach(d => { map[d.id] = { id: d.id, ...d.data() }; });
        setExamGrades(map);
      }, handleSnapshotError),
      onSnapshot(collection(db, `users/${uid}/activities`), (snap) => {
        setActivities(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      }, handleSnapshotError),
      onSnapshot(collection(db, `users/${uid}/activityGrades`), (snap) => {
        const map = {};
        snap.docs.forEach(d => { map[d.id] = { id: d.id, ...d.data() }; });
        setActivityGrades(map);
      }, handleSnapshotError),
      onSnapshot(doc(db, `users/${uid}/settings/preferences`), (snap) => {
        if (snap.exists()) {
          setSettings(prev => ({ ...prev, ...snap.data() }));
        } else if (user.displayName) {
          setSettings(prev => ({ ...prev, teacherName: user.displayName }));
        }
      }, handleSnapshotError),
    ];

    setSyncStatus('synced');
    return () => unsubs.forEach(u => u());
  }, [user, fbServices.db, isDemoMode]);

  // Debounced Batched Firestore Sync Engine
  const flushPendingWrites = useCallback(async () => {
    if (!user || !fbServices.db || isDemoMode) {
      pendingWritesRef.current.clear();
      setSyncStatus('saved');
      return;
    }
    if (!navigator.onLine) {
      setSyncStatus('offline');
      return;
    }
    if (pendingWritesRef.current.size === 0) return;

    setSyncStatus('saving');
    const entries = Array.from(pendingWritesRef.current.entries());
    pendingWritesRef.current.clear();

    try {
      // Firestore batch limit is 500 operations
      for (let i = 0; i < entries.length; i += 450) {
        const slice = entries.slice(i, i + 450);
        const batch = writeBatch(fbServices.db);
        for (const [path, payload] of slice) {
          const ref = doc(fbServices.db, path);
          if (payload === '__DELETE__') {
            batch.delete(ref);
          } else {
            batch.set(ref, {
              ...payload,
              ownerUid: user.uid,
              updatedAt: new Date().toISOString(),
            }, { merge: true });
          }
        }
        await batch.commit();
      }
      setSyncStatus('synced');
    } catch (err) {
      console.error('Sync error:', err);
      // Re-queue failed entries for retry
      entries.forEach(([k, v]) => pendingWritesRef.current.set(k, v));
      setSyncStatus('error');
      setFirestoreError({
        code: err?.code || 'firestore/write-error',
        message: err?.message || 'Failed to save changes to Cloud Firestore.',
      });
    }
  }, [user, fbServices.db, isDemoMode]);

  const queueCloudWrite = useCallback((subCollection, docId, data) => {
    if (!user || isDemoMode) {
      setSyncStatus('saved');
      return;
    }
    const fullPath = `users/${user.uid}/${subCollection}/${docId}`;
    pendingWritesRef.current.set(fullPath, data);
    setSyncStatus(navigator.onLine ? 'pending' : 'offline');

    if (flushTimerRef.current) clearTimeout(flushTimerRef.current);
    flushTimerRef.current = setTimeout(() => {
      flushPendingWrites();
    }, 650);
  }, [user, isDemoMode, flushPendingWrites]);

  // --- Navigation & Selection State ---
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedGroupId, setSelectedGroupId] = useState('');
  const [selectedExamId, setSelectedExamId] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast(prev => (prev && Date.now() - prev.id >= 3200 ? null : prev));
    }, 3400);
  }, []);

  // Auto-select valid active group & exam when data loads
  useEffect(() => {
    const activeGroups = groups.filter(g => !g.archived);
    if (activeGroups.length > 0 && !activeGroups.some(g => g.id === selectedGroupId)) {
      setSelectedGroupId(activeGroups[0].id);
    }
  }, [groups, selectedGroupId]);

  useEffect(() => {
    const activeExams = exams.filter(e => !e.archived);
    if (activeExams.length > 0 && !activeExams.some(e => e.id === selectedExamId)) {
      setSelectedExamId(activeExams[0].id);
    }
  }, [exams, selectedExamId]);

  const rubricsMap = useMemo(() => {
    const m = {};
    rubrics.forEach(r => { m[r.id] = r; });
    return m;
  }, [rubrics]);

  // --- Domain Mutation Helpers (Keep Local State & Cloud Sync Unified) ---
  const upsertGroup = (groupObj) => {
    const now = new Date().toISOString();
    const record = { ...groupObj, createdAt: groupObj.createdAt || now, updatedAt: now };
    setGroups(prev => {
      const idx = prev.findIndex(g => g.id === record.id);
      if (idx >= 0) { const copy = [...prev]; copy[idx] = record; return copy; }
      return [...prev, record];
    });
    queueCloudWrite('groups', record.id, record);
  };

  const deleteGroupCascade = (groupId) => {
    setGroups(prev => prev.filter(g => g.id !== groupId));
    queueCloudWrite('groups', groupId, '__DELETE__');

    students.filter(s => s.groupId === groupId).forEach(s => {
      queueCloudWrite('students', s.id, '__DELETE__');
    });
    setStudents(prev => prev.filter(s => s.groupId !== groupId));

    exams.filter(e => e.groupId === groupId).forEach(e => {
      queueCloudWrite('exams', e.id, '__DELETE__');
    });
    setExams(prev => prev.filter(e => e.groupId !== groupId));

    Object.values(examGrades).filter(g => g.groupId === groupId).forEach(g => {
      queueCloudWrite('examGrades', g.id, '__DELETE__');
    });
    setExamGrades(prev => {
      const next = { ...prev };
      Object.keys(next).forEach(k => { if (next[k].groupId === groupId) delete next[k]; });
      return next;
    });
  };

  const addStudentsBatch = (newStudentsList) => {
    const now = new Date().toISOString();
    const enriched = newStudentsList.map(s => ({
      ...s,
      createdAt: s.createdAt || now,
      updatedAt: now,
    }));
    setStudents(prev => [...prev, ...enriched]);
    enriched.forEach(s => queueCloudWrite('students', s.id, s));
  };

  const updateStudentRecord = (stuObj) => {
    const record = { ...stuObj, updatedAt: new Date().toISOString() };
    setStudents(prev => prev.map(s => (s.id === record.id ? record : s)));
    queueCloudWrite('students', record.id, record);
  };

  const deleteStudentRecord = (stuId) => {
    setStudents(prev => prev.filter(s => s.id !== stuId));
    queueCloudWrite('students', stuId, '__DELETE__');
  };

  const upsertExam = (examObj, asTemplate = false) => {
    const now = new Date().toISOString();
    const record = { ...examObj, createdAt: examObj.createdAt || now, updatedAt: now };
    if (asTemplate) {
      setTemplates(prev => {
        const idx = prev.findIndex(x => x.id === record.id);
        if (idx >= 0) { const c = [...prev]; c[idx] = record; return c; }
        return [...prev, record];
      });
      queueCloudWrite('templates', record.id, record);
    } else {
      setExams(prev => {
        const idx = prev.findIndex(x => x.id === record.id);
        if (idx >= 0) { const c = [...prev]; c[idx] = record; return c; }
        return [...prev, record];
      });
      queueCloudWrite('exams', record.id, record);
    }
  };

  const deleteExamRecord = (examId) => {
    setExams(prev => prev.filter(e => e.id !== examId));
    queueCloudWrite('exams', examId, '__DELETE__');
    Object.values(examGrades).filter(g => g.examId === examId).forEach(g => {
      queueCloudWrite('examGrades', g.id, '__DELETE__');
    });
    setExamGrades(prev => {
      const next = { ...prev };
      Object.keys(next).forEach(k => { if (next[k].examId === examId) delete next[k]; });
      return next;
    });
  };

  const upsertExamGrade = (gradeObj) => {
    const id = gradeObj.id || `${gradeObj.examId}_${gradeObj.studentId}`;
    const record = { ...gradeObj, id, updatedAt: new Date().toISOString() };
    setExamGrades(prev => ({ ...prev, [id]: record }));
    queueCloudWrite('examGrades', id, record);
  };

  const upsertActivity = (actObj) => {
    const record = { ...actObj, updatedAt: new Date().toISOString() };
    setActivities(prev => {
      const idx = prev.findIndex(a => a.id === record.id);
      if (idx >= 0) { const c = [...prev]; c[idx] = record; return c; }
      return [...prev, record];
    });
    queueCloudWrite('activities', record.id, record);
  };

  const upsertActivityGrade = (gradeObj) => {
    const id = gradeObj.id || `${gradeObj.activityId}_${gradeObj.studentId}`;
    const record = { ...gradeObj, id, updatedAt: new Date().toISOString() };
    setActivityGrades(prev => ({ ...prev, [id]: record }));
    queueCloudWrite('activityGrades', id, record);
  };

  const upsertRubric = (rubricObj) => {
    const record = { ...rubricObj, updatedAt: new Date().toISOString() };
    setRubrics(prev => {
      const idx = prev.findIndex(r => r.id === record.id);
      if (idx >= 0) { const c = [...prev]; c[idx] = record; return c; }
      return [...prev, record];
    });
    queueCloudWrite('rubrics', record.id, record);
  };

  const saveSettingsPrefs = (newSettings) => {
    setSettings(newSettings);
    if (newSettings.language) setLang(newSettings.language);
    if (newSettings.theme) setTheme(newSettings.theme);
    queueCloudWrite('settings', 'preferences', newSettings);
  };

  // --- Sign Out Handler with Pending Sync Guard ---
  const [confirmSignOutModal, setConfirmSignOutModal] = useState(false);

  const performSignOut = async () => {
    setConfirmSignOutModal(false);
    if (isDemoMode) {
      setIsDemoMode(false);
      setGroups([]); setStudents([]); setExams([]); setExamGrades({});
      setActivities([]); setActivityGrades({}); setRubrics([]);
      return;
    }
    if (fbServices.auth) {
      await signOut(fbServices.auth);
    }
    // Clear private in-memory records on sign-out for shared device protection
    setGroups([]); setStudents([]); setExams([]); setExamGrades({});
    setActivities([]); setActivityGrades({}); setRubrics([]);
  };

  const handleSignOutClick = () => {
    if (pendingWritesRef.current.size > 0 && !isDemoMode) {
      setConfirmSignOutModal(true);
    } else {
      performSignOut();
    }
  };

  // --- Auth Gate ---
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
        <div className="flex flex-col items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-lg animate-pulse">
            <GraduationCap className="w-6 h-6" />
          </div>
          <p className="text-sm font-medium text-slate-500">{t.common.loading}</p>
        </div>
      </div>
    );
  }

  if (!user && !isDemoMode) {
    return (
      <AuthScreen
        t={t}
        lang={lang}
        setLang={setLang}
        theme={theme}
        setTheme={setTheme}
        fbServices={fbServices}
        onEnterDemo={enterDemoMode}
      />
    );
  }

  // --- Navigation Items ---
  const navItems = [
    { id: 'dashboard', label: t.nav.dashboard, icon: LayoutDashboard },
    { id: 'groups', label: t.nav.groups, icon: Users },
    { id: 'examBuilder', label: t.nav.examBuilder, icon: FilePlus2 },
    { id: 'quickGrading', label: t.nav.quickGrading, icon: Zap, badge: 'Fast' },
    { id: 'bulkGrading', label: t.nav.bulkGrading, icon: Table2 },
    { id: 'gradebook', label: t.nav.gradebook, icon: BookOpen },
    { id: 'rubrics', label: t.nav.rubrics, icon: CheckSquare },
    { id: 'analytics', label: t.nav.analytics, icon: BarChart3 },
    { id: 'reports', label: t.nav.reports, icon: Download },
    { id: 'data', label: t.nav.data, icon: Database },
    { id: 'settings', label: t.nav.settings, icon: Settings },
  ];

  const openStudentProfile = (studentId) => {
    setSelectedStudentId(studentId);
    setActiveTab('studentProfile');
  };

  const navigateToQuickGrade = (examId, groupId) => {
    if (examId) setSelectedExamId(examId);
    if (groupId) setSelectedGroupId(groupId);
    setActiveTab('quickGrading');
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans antialiased">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Left Sidebar Navigation */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
          <button
            onClick={() => { setActiveTab('dashboard'); setMobileMenuOpen(false); }}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-sm">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-base tracking-tight text-slate-900 dark:text-white leading-none">
                {t.appName}
              </div>
              <div className="text-[11px] text-indigo-600 dark:text-indigo-400 font-medium mt-0.5">
                {t.slogan}
              </div>
            </div>
          </button>
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 lg:hidden"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => { setActiveTab(item.id); setMobileMenuOpen(false); }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  active
                    ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${active ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`} />
                  {item.label}
                </span>
                {item.badge && (
                  <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded-md bg-indigo-600 text-white">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Profile, Sync Status, Quick Toggles & Sign Out */}
        <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5 bg-slate-50/70 dark:bg-slate-900/80">
          {/* Live Sync Indicator */}
          <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 text-xs">
            <SyncStatusBadge status={isDemoMode ? 'localOnly' : syncStatus} t={t} />
            {!isDemoMode && (syncStatus === 'pending' || syncStatus === 'error') && (
              <button
                onClick={flushPendingWrites}
                className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium"
                title="Retry sync"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Language & Theme Switchers */}
          <div className="grid grid-cols-2 gap-1.5">
            <button
              onClick={() => setLang(lang === 'en' ? 'es' : 'en')}
              className="flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition"
            >
              <Globe className="w-3.5 h-3.5 text-indigo-500" />
              {lang === 'en' ? 'EN → ES' : 'ES → EN'}
            </button>
            <button
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              className="flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition"
            >
              {theme === 'light' ? <Moon className="w-3.5 h-3.5 text-slate-600" /> : <Sun className="w-3.5 h-3.5 text-amber-400" />}
              {theme === 'light' ? 'Dark' : 'Light'}
            </button>
          </div>

          {/* User Profile & Sign Out */}
          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 flex items-center justify-center font-bold text-xs shrink-0">
                {(settings.teacherName || user?.displayName || user?.email || 'T')[0].toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold truncate text-slate-800 dark:text-slate-200">
                  {isDemoMode ? 'Demo Educator' : (settings.teacherName || user?.displayName || 'Educator')}
                </p>
                <p className="text-[11px] text-slate-500 truncate">
                  {isDemoMode ? 'demo@gradelab.app' : user?.email}
                </p>
              </div>
            </div>
            <button
              onClick={handleSignOutClick}
              title={t.auth.signOut}
              className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Demo Mode Top Banner */}
        {isDemoMode && (
          <div className="bg-indigo-600 text-white px-4 py-2 text-xs sm:text-sm flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-medium">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>{t.auth.demoBanner}</span>
            </div>
            <button
              onClick={performSignOut}
              className="px-3 py-1 rounded-lg bg-white text-indigo-700 font-semibold text-xs hover:bg-indigo-50 transition shrink-0"
            >
              {t.auth.exitDemo}
            </button>
          </div>
        )}

        {/* Unverified Email Banner */}
        {user && !isDemoMode && !user.emailVerified && user.providerData?.[0]?.providerId === 'password' && (
          <div className="bg-amber-50 dark:bg-amber-950/50 border-b border-amber-200 dark:border-amber-800 px-4 py-2 text-xs text-amber-800 dark:text-amber-200 flex items-center justify-between gap-2">
            <span className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              {t.auth.unverifiedEmail}
            </span>
            <button
              onClick={async () => {
                try {
                  await sendEmailVerification(user);
                  showToast(t.auth.verificationSent);
                } catch (e) {
                  showToast(e.message, 'error');
                }
              }}
              className="underline font-semibold hover:text-amber-950"
            >
              {t.auth.resendVerification}
            </button>
          </div>
        )}

        {/* Firestore Permission / Connection Diagnostic Banner */}
        {user && !isDemoMode && firestoreError && (
          <div className="bg-rose-50 dark:bg-rose-950/60 border-b border-rose-200 dark:border-rose-800 px-4 py-2.5 text-xs text-rose-800 dark:text-rose-200 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Firestore Error [{firestoreError.code}]:</span>{' '}
                <span>{firestoreError.message}</span>
                {firestoreError.code === 'permission-denied' && (
                  <span className="block text-[11px] mt-0.5 opacity-90">
                    Verifica en Firebase Console → Firestore Database → Rules que las reglas permitan acceso a <code>users/&#123;userId&#125;/...</code> para tu cuenta autenticada.
                  </span>
                )}
              </div>
            </div>
            <button
              onClick={() => setActiveTab('settings')}
              className="px-2.5 py-1 rounded-lg bg-rose-600 text-white font-semibold text-[11px]"
            >
              Ver Configuración
            </button>
          </div>
        )}

        {/* Mobile Top Bar */}
        <header className="lg:hidden h-14 px-4 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-bold text-sm">{t.appName}</span>
          <SyncStatusBadge status={isDemoMode ? 'localOnly' : syncStatus} t={t} compact />
        </header>

        {/* Active View Workspace */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {activeTab === 'dashboard' && (
            <DashboardView
              t={t}
              groups={groups}
              students={students}
              exams={exams}
              examGrades={examGrades}
              rubricsMap={rubricsMap}
              settings={settings}
              onNavigate={setActiveTab}
              onStartGrading={navigateToQuickGrade}
            />
          )}

          {activeTab === 'groups' && (
            <GroupsView
              t={t}
              groups={groups}
              students={students}
              exams={exams}
              examGrades={examGrades}
              rubricsMap={rubricsMap}
              settings={settings}
              onSaveGroup={upsertGroup}
              onDeleteGroup={deleteGroupCascade}
              onAddStudentsBatch={addStudentsBatch}
              onUpdateStudent={updateStudentRecord}
              onDeleteStudent={deleteStudentRecord}
              onOpenStudentProfile={openStudentProfile}
              showToast={showToast}
            />
          )}

          {activeTab === 'examBuilder' && (
            <ExamBuilderView
              t={t}
              groups={groups}
              exams={exams}
              templates={templates}
              rubrics={rubrics}
              examGrades={examGrades}
              settings={settings}
              onSaveExam={upsertExam}
              onDeleteExam={deleteExamRecord}
              onGradeExam={navigateToQuickGrade}
              showToast={showToast}
            />
          )}

          {activeTab === 'quickGrading' && (
            <QuickGradingView
              t={t}
              groups={groups}
              students={students}
              exams={exams}
              examGrades={examGrades}
              rubrics={rubrics}
              rubricsMap={rubricsMap}
              settings={settings}
              selectedGroupId={selectedGroupId}
              setSelectedGroupId={setSelectedGroupId}
              selectedExamId={selectedExamId}
              setSelectedExamId={setSelectedExamId}
              onSaveGrade={upsertExamGrade}
              onExit={() => setActiveTab('dashboard')}
              showToast={showToast}
            />
          )}

          {activeTab === 'bulkGrading' && (
            <BulkGradingView
              t={t}
              groups={groups}
              students={students}
              exams={exams}
              examGrades={examGrades}
              rubricsMap={rubricsMap}
              settings={settings}
              selectedGroupId={selectedGroupId}
              setSelectedGroupId={setSelectedGroupId}
              selectedExamId={selectedExamId}
              setSelectedExamId={setSelectedExamId}
              onSaveGrade={upsertExamGrade}
              onOpenStudentProfile={openStudentProfile}
              showToast={showToast}
            />
          )}

          {activeTab === 'gradebook' && (
            <GradebookView
              t={t}
              groups={groups}
              students={students}
              exams={exams}
              activities={activities}
              examGrades={examGrades}
              activityGrades={activityGrades}
              rubricsMap={rubricsMap}
              settings={settings}
              selectedGroupId={selectedGroupId}
              setSelectedGroupId={setSelectedGroupId}
              onSaveGroup={upsertGroup}
              onSaveActivity={upsertActivity}
              onSaveActivityGrade={upsertActivityGrade}
              onOpenStudentProfile={openStudentProfile}
              showToast={showToast}
            />
          )}

          {activeTab === 'rubrics' && (
            <RubricsView
              t={t}
              rubrics={rubrics}
              groups={groups}
              students={students}
              settings={settings}
              onSaveRubric={upsertRubric}
              showToast={showToast}
            />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsView
              t={t}
              groups={groups}
              students={students}
              exams={exams}
              activities={activities}
              examGrades={examGrades}
              activityGrades={activityGrades}
              rubricsMap={rubricsMap}
              settings={settings}
            />
          )}

          {activeTab === 'reports' && (
            <ReportsView
              t={t}
              groups={groups}
              students={students}
              exams={exams}
              activities={activities}
              examGrades={examGrades}
              activityGrades={activityGrades}
              rubricsMap={rubricsMap}
              settings={settings}
              showToast={showToast}
            />
          )}

          {activeTab === 'data' && (
            <DataManagementView
              t={t}
              user={user}
              isDemoMode={isDemoMode}
              fbServices={fbServices}
              dataState={{ groups, students, exams, templates, rubrics, examGrades, activities, activityGrades, settings }}
              onRestoreData={(restored, mode) => {
                if (mode === 'replace') {
                  setGroups(restored.groups || []);
                  setStudents(restored.students || []);
                  setExams(restored.exams || []);
                  setTemplates(restored.templates || []);
                  setRubrics(restored.rubrics || []);
                  setExamGrades(restored.examGrades || {});
                  setActivities(restored.activities || []);
                  setActivityGrades(restored.activityGrades || {});
                  if (restored.settings) saveSettingsPrefs(restored.settings);
                } else {
                  // Merge non-destructively by ID
                  const mergeArr = (curr, inc) => {
                    const map = new Map(curr.map(x => [x.id, x]));
                    (inc || []).forEach(x => map.set(x.id, x));
                    return Array.from(map.values());
                  };
                  setGroups(prev => mergeArr(prev, restored.groups));
                  setStudents(prev => mergeArr(prev, restored.students));
                  setExams(prev => mergeArr(prev, restored.exams));
                  setRubrics(prev => mergeArr(prev, restored.rubrics));
                  setActivities(prev => mergeArr(prev, restored.activities));
                  setExamGrades(prev => ({ ...prev, ...(restored.examGrades || {}) }));
                  setActivityGrades(prev => ({ ...prev, ...(restored.activityGrades || {}) }));
                }
                // Queue cloud sync for restored records
                (restored.groups || []).forEach(g => queueCloudWrite('groups', g.id, g));
                (restored.students || []).forEach(s => queueCloudWrite('students', s.id, s));
                (restored.exams || []).forEach(e => queueCloudWrite('exams', e.id, e));
                (restored.rubrics || []).forEach(r => queueCloudWrite('rubrics', r.id, r));
                (restored.activities || []).forEach(a => queueCloudWrite('activities', a.id, a));
                Object.values(restored.examGrades || {}).forEach(g => queueCloudWrite('examGrades', g.id, g));
                Object.values(restored.activityGrades || {}).forEach(g => queueCloudWrite('activityGrades', g.id, g));
                showToast('Backup restored successfully.');
              }}
              onDeleteAllData={() => {
                groups.forEach(g => queueCloudWrite('groups', g.id, '__DELETE__'));
                students.forEach(s => queueCloudWrite('students', s.id, '__DELETE__'));
                exams.forEach(e => queueCloudWrite('exams', e.id, '__DELETE__'));
                rubrics.forEach(r => queueCloudWrite('rubrics', r.id, '__DELETE__'));
                activities.forEach(a => queueCloudWrite('activities', a.id, '__DELETE__'));
                Object.keys(examGrades).forEach(k => queueCloudWrite('examGrades', k, '__DELETE__'));
                Object.keys(activityGrades).forEach(k => queueCloudWrite('activityGrades', k, '__DELETE__'));
                setGroups([]); setStudents([]); setExams([]); setTemplates([]);
                setRubrics([]); setExamGrades({}); setActivities([]); setActivityGrades({});
                showToast('All academic records deleted.');
              }}
              showToast={showToast}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              t={t}
              settings={settings}
              onSaveSettings={saveSettingsPrefs}
              fbServices={fbServices}
              showToast={showToast}
            />
          )}

          {activeTab === 'studentProfile' && (
            <StudentProfileView
              t={t}
              studentId={selectedStudentId}
              students={students}
              groups={groups}
              exams={exams}
              activities={activities}
              examGrades={examGrades}
              activityGrades={activityGrades}
              rubricsMap={rubricsMap}
              settings={settings}
              onUpdateStudent={updateStudentRecord}
              onBack={() => setActiveTab('groups')}
              showToast={showToast}
            />
          )}
        </main>
      </div>

      {/* Sign Out Pending Sync Confirmation Modal */}
      {confirmSignOutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 border border-slate-200 dark:border-slate-800 shadow-xl">
            <div className="flex items-center gap-3 text-amber-600 mb-3">
              <AlertTriangle className="w-6 h-6" />
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">{t.auth.signOut}</h3>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 mb-6">
              {t.auth.pendingSyncWarning}
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setConfirmSignOutModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium"
              >
                {t.common.cancel}
              </button>
              <button
                onClick={performSignOut}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-sm font-semibold hover:bg-rose-700"
              >
                {t.auth.signOut}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global Non-Blocking Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-sm font-medium animate-fade-in">
          {toast.type === 'error' ? (
            <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   6. SYNC STATUS BADGE COMPONENT
============================================================================ */
function SyncStatusBadge({ status, t, compact = false }) {
  const configs = {
    saved: { icon: CheckCircle2, color: 'text-emerald-600 dark:text-emerald-400', label: t.sync.saved },
    synced: { icon: Cloud, color: 'text-emerald-600 dark:text-emerald-400', label: t.sync.synced },
    saving: { icon: RefreshCw, color: 'text-indigo-600 dark:text-indigo-400 animate-spin', label: t.sync.saving },
    pending: { icon: Clock, color: 'text-amber-600 dark:text-amber-400', label: t.sync.pending },
    offline: { icon: CloudOff, color: 'text-slate-500', label: t.sync.offline },
    error: { icon: AlertTriangle, color: 'text-rose-600 dark:text-rose-400', label: t.sync.error },
    localOnly: { icon: Sparkles, color: 'text-indigo-600 dark:text-indigo-400', label: t.sync.localOnly },
  };
  const cfg = configs[status] || configs.saved;
  const Icon = cfg.icon;
  return (
    <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
      <Icon className={`w-3.5 h-3.5 shrink-0 ${cfg.color}`} />
      {!compact && <span className="truncate">{cfg.label}</span>}
    </span>
  );
}

/* ============================================================================
   7. AUTHENTICATION SCREEN
============================================================================ */
function AuthScreen({ t, lang, setLang, theme, setTheme, fbServices, onEnterDemo }) {
  const [mode, setMode] = useState('signin'); // 'signin' | 'signup' | 'forgot'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isFirebaseReady = Boolean(fbServices.auth);

  const handleEmailAuth = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    if (!isFirebaseReady) {
      setErrorMsg(
        fbServices.error
          ? `Firebase Init Error [${fbServices.errorCode}]: ${fbServices.error}`
          : 'Firebase service is unavailable.'
      );
      return;
    }
    setSubmitting(true);
    try {
      if (mode === 'forgot') {
        await sendPasswordResetEmail(fbServices.auth, email.trim());
        setInfoMsg(t.auth.resetSent);
      } else if (mode === 'signup') {
        const cred = await createUserWithEmailAndPassword(fbServices.auth, email.trim(), password);
        if (displayName.trim()) {
          await updateProfile(cred.user, { displayName: displayName.trim() });
        }
        await sendEmailVerification(cred.user).catch(() => {});
      } else {
        await signInWithEmailAndPassword(fbServices.auth, email.trim(), password);
      }
    } catch (err) {
      const code = err?.code ? `[${err.code}] ` : '';
      setErrorMsg(`${code}${err.message.replace('Firebase: ', '')}`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg('');
    if (!isFirebaseReady) {
      setErrorMsg(
        fbServices.error
          ? `Firebase Init Error [${fbServices.errorCode}]: ${fbServices.error}`
          : 'Firebase service is unavailable.'
      );
      return;
    }
    setSubmitting(true);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(fbServices.auth, provider);
    } catch (err) {
      const code = err?.code ? `[${err.code}] ` : '';
      setErrorMsg(`${code}${err.message.replace('Firebase: ', '')}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-4 sm:p-6">
      {/* Top Utility Bar */}
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-sm">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <span className="font-bold text-lg tracking-tight">{t.appName}</span>
            <span className="hidden sm:inline text-xs text-slate-500 ml-2">— {t.slogan}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setLang(lang === 'en' ? 'es' : 'en')}
            className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-medium"
          >
            {lang === 'en' ? 'ES' : 'EN'}
          </button>
          <button
            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-amber-400" />}
          </button>
        </div>
      </div>

      {/* Center Auth Card */}
      <div className="max-w-md w-full mx-auto my-8">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 sm:p-8">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{t.auth.welcome}</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5">{t.auth.subtitle}</p>
          </div>

          {fbServices.error && (
            <div className="mb-5 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-800 dark:text-rose-200 space-y-1">
              <div className="font-bold flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
                Firebase Initialization Error [{fbServices.errorCode}]
              </div>
              <p className="font-mono text-[11px] break-all">{fbServices.error}</p>
            </div>
          )}

          {errorMsg && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
              {errorMsg}
            </div>
          )}

          {infoMsg && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-700 dark:text-emerald-300">
              {infoMsg}
            </div>
          )}

          {/* Google Sign In */}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={submitting}
            className="w-full py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 font-medium text-sm flex items-center justify-center gap-2.5 transition shadow-2xs"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
              <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
              <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
            </svg>
            {t.auth.signInGoogle}
          </button>

          <div className="relative my-5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200 dark:border-slate-800" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white dark:bg-slate-900 px-2.5 text-slate-400">or</span>
            </div>
          </div>

          {/* Email / Password Form */}
          <form onSubmit={handleEmailAuth} className="space-y-3.5">
            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {t.auth.displayName}
                </label>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={e => setDisplayName(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {t.auth.email}
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {mode !== 'forgot' && (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    {t.auth.password}
                  </label>
                  {mode === 'signin' && (
                    <button
                      type="button"
                      onClick={() => setMode('forgot')}
                      className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      {t.auth.forgotPassword}
                    </button>
                  )}
                </div>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-sm transition disabled:opacity-50"
            >
              {mode === 'forgot' ? t.auth.forgotPassword : mode === 'signup' ? t.auth.createAccount : t.auth.signIn}
            </button>
          </form>

          {/* Toggle Sign In / Sign Up */}
          <div className="mt-4 text-center text-xs text-slate-500">
            {mode === 'signin' ? (
              <>
                {t.auth.noAccount}{' '}
                <button onClick={() => setMode('signup')} className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline">
                  {t.auth.createAccount}
                </button>
              </>
            ) : (
              <>
                {t.auth.hasAccount}{' '}
                <button onClick={() => setMode('signin')} className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline">
                  {t.auth.signIn}
                </button>
              </>
            )}
          </div>

          {/* Isolated Demo Mode Card */}
          <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={onEnterDemo}
              className="w-full py-2.5 px-4 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 font-semibold text-sm flex items-center justify-center gap-2 transition"
            >
              <Sparkles className="w-4 h-4" />
              {t.auth.demoMode}
            </button>
            <p className="text-[11px] text-slate-500 text-center mt-1.5">
              {t.auth.demoDesc}
            </p>
          </div>
        </div>
      </div>

      {/* Footer Security Assurance */}
      <footer className="max-w-5xl w-full mx-auto text-center text-xs text-slate-500 flex items-center justify-center gap-2">
        <Shield className="w-3.5 h-3.5 text-emerald-600" />
        <span>Private educator workspaces • Zero external AI tracking on student data</span>
      </footer>
    </div>
  );
}

/* ============================================================================
   8. DASHBOARD VIEW
============================================================================ */
function DashboardView({ t, groups, students, exams, examGrades, rubricsMap, settings, onNavigate, onStartGrading }) {
  const activeGroups = groups.filter(g => !g.archived);
  const activeStudents = students.filter(s => s.active && activeGroups.some(g => g.id === s.groupId));
  const activeExams = exams.filter(e => !e.archived);

  // Compute all real exam grades normalized to 0..10 scale for KPIs
  const allComputedGrades = useMemo(() => {
    const list = [];
    for (const ex of activeExams) {
      const grpStudents = students.filter(s => s.groupId === ex.groupId && s.active);
      const maxG = Number(ex.maxGrade) || 10;
      const passG = Number(ex.passingGrade) || 6;
      for (const stu of grpStudents) {
        const gRec = examGrades[`${ex.id}_${stu.id}`];
        const calc = calculateExamGrade(ex, gRec, rubricsMap);
        if (calc.finalGrade !== null) {
          list.push({
            examId: ex.id,
            groupId: ex.groupId,
            studentId: stu.id,
            rawGrade: calc.finalGrade,
            norm10: (calc.finalGrade / maxG) * 10,
            passed: calc.finalGrade >= passG - 1e-9,
          });
        }
      }
    }
    return list;
  }, [activeExams, students, examGrades, rubricsMap]);

  // Pending exam slots across active exams
  const totalExpectedSlots = activeExams.reduce((acc, ex) => {
    return acc + students.filter(s => s.groupId === ex.groupId && s.active).length;
  }, 0);
  const pendingCount = Math.max(0, totalExpectedSlots - allComputedGrades.length);

  const avgGrade = allComputedGrades.length > 0
    ? allComputedGrades.reduce((a, b) => a + b.rawGrade, 0) / allComputedGrades.length
    : null;
  const passRate = allComputedGrades.length > 0
    ? (allComputedGrades.filter(g => g.passed).length / allComputedGrades.length) * 100
    : null;

  // Group Average Chart Data
  const groupChartData = useMemo(() => {
    return activeGroups.map(g => {
      const gGrades = allComputedGrades.filter(x => x.groupId === g.id);
      const avg = gGrades.length > 0 ? gGrades.reduce((a, b) => a + b.rawGrade, 0) / gGrades.length : 0;
      return {
        name: g.name.length > 16 ? g.name.slice(0, 15) + '…' : g.name,
        avg: Number(applyRounding(avg, settings.defaultDecimals, settings.roundingRule)),
      };
    });
  }, [activeGroups, allComputedGrades, settings]);

  // Skill Performance Chart Data (Normalized %)
  const skillChartData = useMemo(() => {
    const skillMap = {};
    for (const ex of activeExams) {
      const grpStudents = students.filter(s => s.groupId === ex.groupId && s.active);
      for (const stu of grpStudents) {
        const gRec = examGrades[`${ex.id}_${stu.id}`];
        const calc = calculateExamGrade(ex, gRec, rubricsMap);
        for (const sec of ex.sections || []) {
          const res = calc.sectionScores[sec.id];
          if (res && res.score !== null && res.maxScore > 0) {
            const pct = (res.score / res.maxScore) * 100;
            if (!skillMap[sec.name]) skillMap[sec.name] = [];
            skillMap[sec.name].push(pct);
          }
        }
      }
    }
    return Object.entries(skillMap).map(([skill, arr]) => ({
      skill,
      pct: Math.round((arr.reduce((a, b) => a + b, 0) / arr.length) * 10) / 10,
    }));
  }, [activeExams, students, examGrades, rubricsMap]);

  // Grade Distribution Histogram
  const distChartData = useMemo(() => {
    const buckets = [
      { range: '0 - 5.9', count: 0 },
      { range: '6.0 - 6.9', count: 0 },
      { range: '7.0 - 7.9', count: 0 },
      { range: '8.0 - 8.9', count: 0 },
      { range: '9.0 - 10', count: 0 },
    ];
    allComputedGrades.forEach(g => {
      if (g.norm10 < 6) buckets[0].count++;
      else if (g.norm10 < 7) buckets[1].count++;
      else if (g.norm10 < 8) buckets[2].count++;
      else if (g.norm10 < 9) buckets[3].count++;
      else buckets[4].count++;
    });
    return buckets;
  }, [allComputedGrades]);

  const quickActionBtns = [
    { label: t.dashboard.createGroup, icon: Users, action: () => onNavigate('groups'), color: 'bg-indigo-600 text-white' },
    { label: t.dashboard.addStudents, icon: UserPlus, action: () => onNavigate('groups'), color: 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700' },
    { label: t.dashboard.createExam, icon: FilePlus2, action: () => onNavigate('examBuilder'), color: 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700' },
    { label: t.dashboard.startGrading, icon: Zap, action: () => onNavigate('quickGrading'), color: 'bg-emerald-600 text-white' },
    { label: t.dashboard.openGradebook, icon: BookOpen, action: () => onNavigate('gradebook'), color: 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700' },
    { label: t.dashboard.createRubric, icon: CheckSquare, action: () => onNavigate('rubrics'), color: 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700' },
    { label: t.dashboard.exportResults, icon: Download, action: () => onNavigate('reports'), color: 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{t.dashboard.title}</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{t.dashboard.subtitle}</p>
      </div>

      {/* Quick Actions Bar */}
      <div className="flex flex-wrap gap-2">
        {quickActionBtns.map((btn, idx) => {
          const Icon = btn.icon;
          return (
            <button
              key={idx}
              onClick={btn.action}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 shadow-2xs hover:opacity-90 transition ${btn.color}`}
            >
              <Icon className="w-3.5 h-3.5" />
              {btn.label}
            </button>
          );
        })}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
        <KpiCard label={t.dashboard.activeGroups} value={activeGroups.length} icon={Users} accent="indigo" />
        <KpiCard label={t.dashboard.totalStudents} value={activeStudents.length} icon={GraduationCap} accent="sky" />
        <KpiCard
          label={t.dashboard.averageGrade}
          value={avgGrade !== null ? formatGrade(avgGrade, settings.defaultDecimals, settings.roundingRule) : '—'}
          icon={Award}
          accent="emerald"
        />
        <KpiCard label={t.dashboard.pendingAssessments} value={pendingCount} icon={Clock} accent="amber" />
        <KpiCard
          label={t.dashboard.passRate}
          value={passRate !== null ? `${passRate.toFixed(1)}%` : '—'}
          icon={CheckCircle2}
          accent="violet"
        />
        <KpiCard label={t.dashboard.studentsGraded} value={allComputedGrades.length} icon={CheckSquare} accent="teal" />
      </div>

      {/* Empty State Onboarding Guide if Teacher has 0 Groups */}
      {activeGroups.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-8 sm:p-12 text-center">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto mb-4">
            <Sparkles className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">{t.dashboard.emptyTitle}</h2>
          <p className="text-sm text-slate-500 max-w-md mx-auto mt-1.5 mb-6">{t.dashboard.emptyDesc}</p>
          <button
            onClick={() => onNavigate('groups')}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 inline-flex items-center gap-2 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            {t.dashboard.createGroup}
          </button>
        </div>
      ) : (
        <>
          {/* Current Assessments Progress Section */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-2xs">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-base text-slate-900 dark:text-white">{t.dashboard.currentAssessments}</h2>
              <button
                onClick={() => onNavigate('examBuilder')}
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                + {t.dashboard.createExam}
              </button>
            </div>

            {activeExams.length === 0 ? (
              <p className="text-sm text-slate-500 py-4">{t.dashboard.noAssessments}</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {activeExams.map((ex) => {
                  const grp = groups.find(g => g.id === ex.groupId);
                  const grpStudents = students.filter(s => s.groupId === ex.groupId && s.active);
                  const gradedCount = grpStudents.filter(stu => {
                    const rec = examGrades[`${ex.id}_${stu.id}`];
                    return rec && (rec.status === 'graded' || rec.status === 'absent' || rec.status === 'excused');
                  }).length;
                  const pct = grpStudents.length > 0 ? (gradedCount / grpStudents.length) * 100 : 0;

                  return (
                    <div
                      key={ex.id}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                            {grp?.name || 'Group'}
                          </span>
                          <span className="text-xs text-slate-400">{ex.date}</span>
                        </div>
                        <h3 className="font-bold text-sm text-slate-900 dark:text-white mt-2">{ex.name}</h3>
                        <p className="text-xs text-slate-500 mt-1">
                          {gradedCount} {t.dashboard.studentsGradedOf} {grpStudents.length} {t.dashboard.studentsGradedSuffix}
                        </p>
                      </div>

                      <div>
                        <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                          <span className="text-indigo-600 dark:text-indigo-400">{pct.toFixed(1)}% {t.dashboard.completed}</span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden mb-3">
                          <div
                            className="h-full bg-indigo-600 rounded-full transition-all duration-300"
                            style={{ width: `${Math.min(100, pct)}%` }}
                          />
                        </div>
                        <button
                          onClick={() => onStartGrading(ex.id, ex.groupId)}
                          className="w-full py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                        >
                          <Zap className="w-3.5 h-3.5" />
                          {t.dashboard.startGrading}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Analytics Charts Grid */}
          {allComputedGrades.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {/* Group Performance */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-2xs">
                <h3 className="font-bold text-sm mb-4">{t.dashboard.overallPerformance}</h3>
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={groupChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                      <YAxis domain={[0, 10]} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="avg" fill="#4F46E5" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Average by Skill */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-2xs">
                <h3 className="font-bold text-sm mb-4">{t.dashboard.averageBySkill}</h3>
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={skillChartData} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                      <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11 }} />
                      <YAxis dataKey="skill" type="category" width={85} tick={{ fontSize: 11 }} />
                      <Tooltip formatter={(v) => `${v}%`} />
                      <Bar dataKey="pct" fill="#0D9488" radius={[0, 6, 6, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Grade Distribution */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-2xs">
                <h3 className="font-bold text-sm mb-4">{t.dashboard.gradeDistribution}</h3>
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={distChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                      <XAxis dataKey="range" tick={{ fontSize: 11 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#6366F1" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function KpiCard({ label, value, icon: Icon, accent }) {
  const colors = {
    indigo: 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400',
    sky: 'bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400',
    emerald: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400',
    amber: 'bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400',
    violet: 'bg-violet-50 dark:bg-violet-950/60 text-violet-600 dark:text-violet-400',
    teal: 'bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400',
  };
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-2xs">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">{label}</span>
        <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${colors[accent] || colors.indigo}`}>
          <Icon className="w-3.5 h-3.5" />
        </div>
      </div>
      <div className="text-xl font-bold text-slate-900 dark:text-white">{value}</div>
    </div>
  );
}

/* ============================================================================
   9. MY GROUPS & STUDENT ROSTER MANAGEMENT (WITH PASTE STUDENT LIST & EXCEL)
============================================================================ */
const LEVEL_OPTIONS = ['A1', 'A1+', 'A2', 'B1', 'B2', 'C1', 'C2', 'Custom'];
const GROUP_COLORS = ['#4F46E5', '#0D9488', '#2563EB', '#7C3AED', '#DB2777', '#D97706', '#059669'];

function GroupsView({
  t, groups, students, exams, examGrades, rubricsMap, settings,
  onSaveGroup, onDeleteGroup, onAddStudentsBatch, onUpdateStudent, onDeleteStudent, onOpenStudentProfile, showToast
}) {
  const [tab, setTab] = useState('active'); // 'active' | 'archived'
  const [search, setSearch] = useState('');
  const [periodFilter, setPeriodFilter] = useState('all');
  const [activeGroupId, setActiveGroupId] = useState('');

  // Group Form Modal State
  const [groupModalOpen, setGroupModalOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState(null);
  const [deleteTargetGroup, setDeleteTargetGroup] = useState(null);

  // Student Registration Modals
  const [pasteModalOpen, setPasteModalOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [indName, setIndName] = useState('');
  const [indCode, setIndCode] = useState('');
  const [indObs, setIndObs] = useState('');
  const [showIndExtra, setShowIndExtra] = useState(false);
  const [studentSearch, setStudentSearch] = useState('');

  const filteredGroups = useMemo(() => {
    return groups.filter(g => {
      if (tab === 'active' && g.archived) return false;
      if (tab === 'archived' && !g.archived) return false;
      if (periodFilter !== 'all' && g.period !== periodFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          g.name.toLowerCase().includes(q) ||
          (g.level || '').toLowerCase().includes(q) ||
          (g.schedule || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [groups, tab, periodFilter, search]);

  useEffect(() => {
    if (filteredGroups.length > 0 && !filteredGroups.some(g => g.id === activeGroupId)) {
      setActiveGroupId(filteredGroups[0].id);
    } else if (filteredGroups.length === 0) {
      setActiveGroupId('');
    }
  }, [filteredGroups, activeGroupId]);

  const currentGroup = groups.find(g => g.id === activeGroupId);
  const groupStudents = useMemo(() => {
    return students
      .filter(s => s.groupId === activeGroupId)
      .sort((a, b) => (a.listNumber || 0) - (b.listNumber || 0));
  }, [students, activeGroupId]);

  const visibleStudents = useMemo(() => {
    if (!studentSearch.trim()) return groupStudents;
    const q = studentSearch.toLowerCase();
    return groupStudents.filter(
      s => s.fullName.toLowerCase().includes(q) || (s.studentCode || '').toLowerCase().includes(q)
    );
  }, [groupStudents, studentSearch]);

  const openCreateGroupModal = () => {
    setEditingGroup({
      id: generateId('grp'),
      name: '',
      level: 'A1',
      customLevel: '',
      period: settings.periods?.[0] || '2026-B',
      schedule: '',
      description: '',
      color: '#4F46E5',
      archived: false,
      gradingConfig: {
        maxGrade: settings.defaultMaxGrade || 10,
        passingGrade: settings.defaultPassGrade || 6,
        intraMode: 'equal',
        absentPolicy: 'exclude',
        missingPolicy: 'zero',
        excusedPolicy: 'exclude',
        weights: [
          { category: 'Exams', weight: 40 },
          { category: 'Homework', weight: 20 },
          { category: 'Projects', weight: 20 },
          { category: 'Classwork', weight: 10 },
          { category: 'Participation', weight: 10 },
        ],
      },
    });
    setGroupModalOpen(true);
  };

  const handleSaveGroupSubmit = (e) => {
    e.preventDefault();
    if (!editingGroup.name.trim()) return;
    const finalLevel = editingGroup.level === 'Custom' && editingGroup.customLevel?.trim()
      ? editingGroup.customLevel.trim()
      : editingGroup.level;
    onSaveGroup({ ...editingGroup, name: editingGroup.name.trim(), level: finalLevel });
    setActiveGroupId(editingGroup.id);
    setGroupModalOpen(false);
    showToast('Group saved successfully.');
  };

  const handleAddSingleStudent = (e) => {
    e.preventDefault();
    if (!indName.trim() || !currentGroup) return;
    const maxNum = groupStudents.reduce((m, s) => Math.max(m, Number(s.listNumber) || 0), 0);
    onAddStudentsBatch([{
      id: generateId('stu'),
      groupId: currentGroup.id,
      listNumber: maxNum + 1,
      fullName: indName.trim().replace(/\s+/g, ' '),
      studentCode: indCode.trim(),
      active: true,
      observations: indObs.trim(),
    }]);
    setIndName('');
    setIndCode('');
    setIndObs('');
    showToast('Student added to roster.');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t.groups.title}</h1>
          <p className="text-sm text-slate-500 mt-0.5">{t.groups.subtitle}</p>
        </div>
        <button
          onClick={openCreateGroupModal}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold flex items-center gap-2 shadow-sm transition"
        >
          <Plus className="w-4 h-4" />
          {t.groups.newGroup}
        </button>
      </div>

      {/* Filters & Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800">
          <button
            onClick={() => setTab('active')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
              tab === 'active' ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-2xs' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {t.groups.activeTab} ({groups.filter(g => !g.archived).length})
          </button>
          <button
            onClick={() => setTab('archived')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
              tab === 'archived' ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-2xs' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {t.groups.archivedTab} ({groups.filter(g => g.archived).length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder={t.groups.searchPlaceholder}
              className="pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs w-60 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <select
            value={periodFilter}
            onChange={e => setPeriodFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-medium"
          >
            <option value="all">{t.groups.allPeriods}</option>
            {(settings.periods || []).map(p => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Group Cards Selector */}
      {filteredGroups.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center">
          <p className="text-sm text-slate-500 mb-4">No groups match your current view.</p>
          <button
            onClick={openCreateGroupModal}
            className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold"
          >
            + {t.groups.newGroup}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredGroups.map(grp => {
            const count = students.filter(s => s.groupId === grp.id && s.active).length;
            const exCount = exams.filter(e => e.groupId === grp.id && !e.archived).length;
            const selected = grp.id === activeGroupId;
            return (
              <div
                key={grp.id}
                onClick={() => setActiveGroupId(grp.id)}
                className={`cursor-pointer rounded-2xl border p-5 transition-all bg-white dark:bg-slate-900 ${
                  selected
                    ? 'border-indigo-600 ring-2 ring-indigo-600/20 shadow-sm'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: grp.color || '#4F46E5' }} />
                    <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {grp.level}
                    </span>
                    <span className="text-xs text-slate-400">{grp.period}</span>
                  </div>
                  <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
                    <button
                      onClick={() => { setEditingGroup(grp); setGroupModalOpen(true); }}
                      title={t.groups.editGroup}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        onSaveGroup({ ...grp, archived: !grp.archived });
                        showToast(grp.archived ? 'Group restored.' : 'Group archived.');
                      }}
                      title={grp.archived ? t.groups.unarchive : t.groups.archive}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <Archive className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setDeleteTargetGroup(grp)}
                      title={t.groups.delete}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <h3 className="font-bold text-base text-slate-900 dark:text-white mt-2.5">{grp.name}</h3>
                {grp.schedule && (
                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    {grp.schedule}
                  </p>
                )}

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {count} {t.groups.studentsCount}
                  </span>
                  <span className="text-slate-500">
                    {exCount} {t.groups.examsCount}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Selected Group Student Roster Workspace */}
      {currentGroup && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-2xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: currentGroup.color }} />
                <h2 className="font-bold text-lg">{currentGroup.name} — {t.students.title}</h2>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {groupStudents.length} registered students • Level {currentGroup.level} • {currentGroup.period}
              </p>
            </div>

            {/* Three Registration Methods: Paste Student List (Primary), Import Excel/CSV, Individual */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setPasteModalOpen(true)}
                className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-2 shadow-sm transition"
              >
                <ClipboardPaste className="w-4 h-4" />
                {t.students.pasteList}
              </button>
              <button
                onClick={() => setImportModalOpen(true)}
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-semibold flex items-center gap-2 transition"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                {t.students.importFile}
              </button>
            </div>
          </div>

          {/* Method A: Fast Inline Individual Student Form (Only Full Name Required by Default) */}
          <form onSubmit={handleAddSingleStudent} className="bg-slate-50 dark:bg-slate-800/50 p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-700/80 space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex-1 min-w-[220px]">
                <input
                  type="text"
                  required
                  value={indName}
                  onChange={e => setIndName(e.target.value)}
                  placeholder={`${t.students.addIndividual}: ${t.students.fullName}...`}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <button
                type="button"
                onClick={() => setShowIndExtra(!showIndExtra)}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-600 dark:text-slate-300"
              >
                {showIndExtra ? '− Options' : '+ ID / Notes'}
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-indigo-600 text-white text-xs font-semibold hover:opacity-90 flex items-center gap-1.5"
              >
                <UserPlus className="w-3.5 h-3.5" />
                Add
              </button>
            </div>

            {showIndExtra && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                <input
                  type="text"
                  value={indCode}
                  onChange={e => setIndCode(e.target.value)}
                  placeholder={t.students.studentId}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                />
                <input
                  type="text"
                  value={indObs}
                  onChange={e => setIndObs(e.target.value)}
                  placeholder={t.students.observations}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                />
              </div>
            )}
          </form>

          {/* Search Roster */}
          {groupStudents.length > 0 && (
            <div className="flex items-center justify-between gap-2">
              <div className="relative max-w-xs w-full">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={studentSearch}
                  onChange={e => setStudentSearch(e.target.value)}
                  placeholder={t.students.searchStudents}
                  className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                />
              </div>
            </div>
          )}

          {/* Student Roster Table */}
          {visibleStudents.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500">
              {t.students.noStudents}
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-500 uppercase">
                    <th className="py-2.5 px-3 w-16">{t.students.listNumber}</th>
                    <th className="py-2.5 px-3">{t.students.fullName}</th>
                    <th className="py-2.5 px-3 hidden sm:table-cell">{t.students.studentId}</th>
                    <th className="py-2.5 px-3">{t.students.status}</th>
                    <th className="py-2.5 px-3 text-right">{t.common.actions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {visibleStudents.map((stu) => (
                    <tr key={stu.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition">
                      <td className="py-2.5 px-3 font-mono text-xs text-slate-500">{stu.listNumber}</td>
                      <td className="py-2.5 px-3 font-medium">
                        <button
                          onClick={() => onOpenStudentProfile(stu.id)}
                          className="text-left hover:text-indigo-600 dark:hover:text-indigo-400 font-semibold transition"
                        >
                          {stu.fullName}
                        </button>
                      </td>
                      <td className="py-2.5 px-3 text-xs text-slate-500 hidden sm:table-cell">
                        {stu.studentCode || '—'}
                      </td>
                      <td className="py-2.5 px-3">
                        <button
                          onClick={() => onUpdateStudent({ ...stu, active: !stu.active })}
                          className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                            stu.active
                              ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                          }`}
                        >
                          {stu.active ? t.students.active : t.students.inactive}
                        </button>
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() => onOpenStudentProfile(stu.id)}
                            title={t.students.viewProfile}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              onDeleteStudent(stu.id);
                              showToast('Student removed.');
                            }}
                            title={t.common.delete}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Create / Edit Group Modal */}
      {groupModalOpen && editingGroup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <form
            onSubmit={handleSaveGroupSubmit}
            className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full p-6 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg">{editingGroup.name ? t.groups.editGroup : t.groups.newGroup}</h3>
              <button type="button" onClick={() => setGroupModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">{t.groups.groupName} *</label>
              <input
                type="text"
                required
                value={editingGroup.name}
                onChange={e => setEditingGroup({ ...editingGroup, name: e.target.value })}
                placeholder="e.g., A1 Morning — Group 101"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">{t.groups.level}</label>
                <select
                  value={LEVEL_OPTIONS.includes(editingGroup.level) ? editingGroup.level : 'Custom'}
                  onChange={e => setEditingGroup({ ...editingGroup, level: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                >
                  {LEVEL_OPTIONS.map(lv => <option key={lv} value={lv}>{lv}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">{t.groups.period}</label>
                <select
                  value={editingGroup.period}
                  onChange={e => setEditingGroup({ ...editingGroup, period: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                >
                  {(settings.periods || ['2026-B']).map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
            </div>

            {editingGroup.level === 'Custom' && (
              <div>
                <label className="block text-xs font-medium mb-1">{t.groups.customLevel}</label>
                <input
                  type="text"
                  required
                  value={editingGroup.customLevel || ''}
                  onChange={e => setEditingGroup({ ...editingGroup, customLevel: e.target.value })}
                  placeholder="e.g., TOEFL Prep / Business English"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium mb-1">{t.groups.schedule}</label>
              <input
                type="text"
                value={editingGroup.schedule || ''}
                onChange={e => setEditingGroup({ ...editingGroup, schedule: e.target.value })}
                placeholder="Mon / Wed 09:00 - 10:30"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">{t.groups.color}</label>
              <div className="flex items-center gap-2">
                {GROUP_COLORS.map(c => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setEditingGroup({ ...editingGroup, color: c })}
                    className={`w-7 h-7 rounded-full transition ${editingGroup.color === c ? 'ring-2 ring-offset-2 ring-indigo-600 scale-110' : ''}`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setGroupModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium"
              >
                {t.common.cancel}
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700"
              >
                {t.groups.saveGroup}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Group Confirmation Modal */}
      {deleteTargetGroup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 border border-slate-200 dark:border-slate-800 shadow-xl">
            <div className="flex items-center gap-2.5 text-rose-600 mb-3">
              <AlertTriangle className="w-6 h-6" />
              <h3 className="font-bold text-lg">{t.groups.delete}: {deleteTargetGroup.name}</h3>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 mb-5">
              {t.groups.deleteWarning}
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setDeleteTargetGroup(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium"
              >
                {t.common.cancel}
              </button>
              <button
                onClick={() => {
                  onDeleteGroup(deleteTargetGroup.id);
                  setDeleteTargetGroup(null);
                  showToast('Group permanently deleted.');
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700"
              >
                {t.groups.delete}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Method B: Paste Student List Modal */}
      {pasteModalOpen && currentGroup && (
        <PasteStudentListModal
          t={t}
          group={currentGroup}
          existingStudents={groupStudents}
          onClose={() => setPasteModalOpen(false)}
          onConfirmAdd={(items) => {
            const startNum = groupStudents.reduce((m, s) => Math.max(m, Number(s.listNumber) || 0), 0);
            const newRecords = items.map((item, idx) => ({
              id: generateId('stu'),
              groupId: currentGroup.id,
              listNumber: startNum + idx + 1,
              fullName: item.fullName.trim().replace(/\s+/g, ' '),
              studentCode: '',
              active: true,
              observations: '',
            }));
            onAddStudentsBatch(newRecords);
            setPasteModalOpen(false);
            showToast(`${newRecords.length} students registered successfully!`);
          }}
        />
      )}

      {/* Method C: Import Excel / CSV Modal */}
      {importModalOpen && currentGroup && (
        <ImportStudentsFileModal
          t={t}
          group={currentGroup}
          existingStudents={groupStudents}
          onClose={() => setImportModalOpen(false)}
          onConfirmImport={(rows) => {
            const startNum = groupStudents.reduce((m, s) => Math.max(m, Number(s.listNumber) || 0), 0);
            const newRecords = rows.map((r, idx) => ({
              id: generateId('stu'),
              groupId: currentGroup.id,
              listNumber: r.listNumber || startNum + idx + 1,
              fullName: r.fullName.trim().replace(/\s+/g, ' '),
              studentCode: r.studentCode || '',
              active: true,
              observations: '',
            }));
            onAddStudentsBatch(newRecords);
            setImportModalOpen(false);
            showToast(`${newRecords.length} students imported successfully!`);
          }}
        />
      )}
    </div>
  );
}

/* ============================================================================
   10. PASTE STUDENT LIST MODAL (FLAGSHIP BULK STUDENT PARSER)
============================================================================ */
function PasteStudentListModal({ t, group, existingStudents, onClose, onConfirmAdd }) {
  const [rawText, setRawText] = useState('');
  const [rows, setRows] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleTextChange = (text) => {
    setRawText(text);
    const parsed = parsePastedStudentList(text, existingStudents);
    setRows(parsed);
  };

  const startListNum = existingStudents.reduce((m, s) => Math.max(m, Number(s.listNumber) || 0), 0);
  const selectedRows = rows.filter(r => r.selected && r.fullName.trim());
  const dupCount = rows.filter(r => r.isDuplicate).length;

  const sortAlphabetically = () => {
    setRows(prev => [...prev].sort((a, b) => a.fullName.localeCompare(b.fullName)));
  };

  const restoreOriginalOrder = () => {
    setRows(parsePastedStudentList(rawText, existingStudents));
  };

  const handleConfirm = () => {
    if (isSubmitting || selectedRows.length === 0) return;
    setIsSubmitting(true);
    onConfirmAdd(selectedRows);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col border border-slate-200 dark:border-slate-800 shadow-2xl">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-lg">{t.students.pasteModalTitle}</h3>
            <p className="text-xs text-slate-500 mt-0.5">{t.students.pasteModalDesc}</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          <div>
            <textarea
              rows={6}
              autoFocus
              value={rawText}
              onChange={e => handleTextChange(e.target.value)}
              placeholder={t.students.pastePlaceholder}
              className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-sans focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Dynamic Counters & Controls */}
          {rows.length > 0 && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 dark:bg-slate-800/70 p-3 rounded-xl border border-slate-200/80 dark:border-slate-700/80">
                <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
                  <span className="text-slate-700 dark:text-slate-200">
                    {rows.length} {t.students.detected}
                  </span>
                  <span className="text-emerald-600 dark:text-emerald-400">
                    • {selectedRows.length} {t.students.readyToAdd}
                  </span>
                  <span className={dupCount > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400'}>
                    • {dupCount} {t.students.possibleDuplicates}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={restoreOriginalOrder}
                    className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium hover:bg-slate-100"
                  >
                    {t.students.keepOrder}
                  </button>
                  <button
                    type="button"
                    onClick={sortAlphabetically}
                    className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium hover:bg-slate-100"
                  >
                    {t.students.sortAlpha}
                  </button>
                  <button
                    type="button"
                    onClick={() => { setRawText(''); setRows([]); }}
                    className="px-2.5 py-1 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-medium"
                  >
                    {t.students.clearList}
                  </button>
                </div>
              </div>

              {/* Editable Preview Table */}
              <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden max-h-72 overflow-y-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead className="bg-slate-50 dark:bg-slate-800 sticky top-0 z-10 border-b border-slate-200 dark:border-slate-700 text-xs text-slate-500">
                    <tr>
                      <th className="py-2 px-3 w-10">✓</th>
                      <th className="py-2 px-3 w-16">{t.students.listNumber}</th>
                      <th className="py-2 px-3">{t.students.fullName}</th>
                      <th className="py-2 px-3">{t.students.status}</th>
                      <th className="py-2 px-3 w-12"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {rows.map((row, idx) => (
                      <tr key={row.tempId} className={!row.selected ? 'opacity-50' : ''}>
                        <td className="py-2 px-3">
                          <input
                            type="checkbox"
                            checked={row.selected}
                            onChange={e => {
                              const checked = e.target.checked;
                              setRows(prev => prev.map(r => r.tempId === row.tempId ? { ...r, selected: checked } : r));
                            }}
                            className="rounded text-indigo-600"
                          />
                        </td>
                        <td className="py-2 px-3 font-mono text-xs text-slate-500">
                          {startListNum + idx + 1}
                        </td>
                        <td className="py-1.5 px-3">
                          <input
                            type="text"
                            value={row.fullName}
                            onChange={e => {
                              const val = e.target.value;
                              setRows(prev => prev.map(r => r.tempId === row.tempId ? { ...r, fullName: val } : r));
                            }}
                            className="w-full px-2 py-1 rounded-lg border border-transparent hover:border-slate-200 dark:hover:border-slate-700 focus:border-indigo-500 bg-transparent text-sm focus:outline-none"
                          />
                        </td>
                        <td className="py-2 px-3">
                          {row.isDuplicate ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300">
                              <AlertTriangle className="w-3 h-3" />
                              {t.students.duplicateBadge}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                              <Check className="w-3 h-3" />
                              {t.students.readyBadge}
                            </span>
                          )}
                        </td>
                        <td className="py-2 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => setRows(prev => prev.filter(r => r.tempId !== row.tempId))}
                            className="p-1 text-slate-400 hover:text-rose-600"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium"
          >
            {t.common.cancel}
          </button>
          <button
            type="button"
            disabled={selectedRows.length === 0 || isSubmitting}
            onClick={handleConfirm}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm disabled:opacity-50 transition"
          >
            {t.students.addStudentsBtn.replace('{count}', selectedRows.length)}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   11. IMPORT EXCEL / CSV MODAL (SHEETJS)
============================================================================ */
function ImportStudentsFileModal({ t, onClose, onConfirmImport }) {
  const [rawRows, setRawRows] = useState([]);
  const [headers, setHeaders] = useState([]);
  const [nameCol, setNameCol] = useState('');
  const [idCol, setIdCol] = useState('');

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (evt) => {
      const xlsxLib = await getXlsxEngine();
      if (xlsxLib) {
        const data = new Uint8Array(evt.target.result);
        const workbook = xlsxLib.read(data, { type: 'array' });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        const json = xlsxLib.utils.sheet_to_json(firstSheet, { defval: '' });
        if (json.length > 0) {
          const cols = Object.keys(json[0]);
          setHeaders(cols);
          setRawRows(json);
          const autoName = cols.find(c => /name|nombre|alumno|student/i.test(c)) || cols[0];
          const autoId = cols.find(c => /id|matricula|code|cuenta/i.test(c)) || '';
          setNameCol(autoName);
          setIdCol(autoId);
        }
        return;
      }

      // Native CSV/TSV parser fallback if SheetJS CDN is unreachable
      const text = new TextDecoder('utf-8').decode(evt.target.result);
      const lines = text.split(/\r?\n/).filter(l => l.trim());
      if (lines.length < 2) return;
      const sep = lines[0].includes('\t') ? '\t' : lines[0].includes(';') ? ';' : ',';
      const cols = lines[0].split(sep).map(h => h.replace(/^"|"$/g, '').trim());
      const json = lines.slice(1).map(line => {
        const vals = line.split(sep).map(v => v.replace(/^"|"$/g, '').trim());
        const obj = {};
        cols.forEach((c, idx) => { obj[c] = vals[idx] || ''; });
        return obj;
      });
      setHeaders(cols);
      setRawRows(json);
      setNameCol(cols.find(c => /name|nombre|alumno|student/i.test(c)) || cols[0]);
      setIdCol(cols.find(c => /id|matricula|code|cuenta/i.test(c)) || '');
    };
    reader.readAsArrayBuffer(file);
  };

  const mappedPreview = useMemo(() => {
    if (!nameCol) return [];
    return rawRows
      .map(r => ({
        fullName: String(r[nameCol] || '').trim().replace(/\s+/g, ' '),
        studentCode: idCol ? String(r[idCol] || '').trim() : '',
      }))
      .filter(r => r.fullName && !HEADER_BLACKLIST.has(r.fullName.toLowerCase()));
  }, [rawRows, nameCol, idCol]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-2xl w-full p-6 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-lg">{t.students.importModalTitle}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X className="w-5 h-5" /></button>
        </div>

        <label className="block border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-6 text-center cursor-pointer hover:border-indigo-500 transition">
          <Upload className="w-6 h-6 text-indigo-600 mx-auto mb-2" />
          <span className="text-xs font-semibold text-indigo-600">{t.students.selectFile}</span>
          <input type="file" accept=".xlsx,.xls,.csv" onChange={handleFileUpload} className="hidden" />
        </label>

        {headers.length > 0 && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">{t.students.nameColumn}</label>
                <select
                  value={nameCol}
                  onChange={e => setNameCol(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                >
                  {headers.map(h => <option key={h} value={h}>{h}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">{t.students.idColumn}</label>
                <select
                  value={idCol}
                  onChange={e => setIdCol(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                >
                  <option value="">{t.common.none}</option>
                  {headers.map(h => <option key={h} value={h}>{h}</option>)}
                </select>
              </div>
            </div>

            <div className="max-h-56 overflow-y-auto border border-slate-200 dark:border-slate-800 rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
                  <tr>
                    <th className="py-2 px-3">#</th>
                    <th className="py-2 px-3">{t.students.fullName}</th>
                    <th className="py-2 px-3">{t.students.studentId}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {mappedPreview.map((row, idx) => (
                    <tr key={idx}>
                      <td className="py-1.5 px-3 text-slate-400">{idx + 1}</td>
                      <td className="py-1.5 px-3 font-medium">{row.fullName}</td>
                      <td className="py-1.5 px-3 text-slate-500">{row.studentCode || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <button onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium">
            {t.common.cancel}
          </button>
          <button
            disabled={mappedPreview.length === 0}
            onClick={() => onConfirmImport(mappedPreview)}
            className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold disabled:opacity-50"
          >
            {t.students.importBtn.replace('{count}', mappedPreview.length)}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   12. EXAM BUILDER VIEW (MULTI-SECTION, SUBSECTIONS, TEMPLATES & VALIDATION)
============================================================================ */
function ExamBuilderView({
  t, groups, exams, templates, rubrics, examGrades, settings,
  onSaveExam, onDeleteExam, onGradeExam, showToast
}) {
  const activeGroups = groups.filter(g => !g.archived);
  const [editingExam, setEditingExam] = useState(null);
  const [assignGroupModalExam, setAssignGroupModalExam] = useState(null);
  const [targetAssignGroupId, setTargetAssignGroupId] = useState('');

  const createEmptyExam = () => ({
    id: generateId('exm'),
    name: '',
    groupId: activeGroups[0]?.id || '',
    date: new Date().toISOString().slice(0, 10),
    unit: '',
    period: settings.periods?.[0] || '2026-B',
    maxGrade: settings.defaultMaxGrade || 10,
    passingGrade: settings.defaultPassGrade || 6,
    decimals: settings.defaultDecimals ?? 2,
    description: '',
    archived: false,
    sections: [
      { id: generateId('sec'), name: 'Listening', type: 'correct_answers', totalQuestions: 12, maxScore: 2.5, subsections: [] },
      { id: generateId('sec'), name: 'Vocabulary', type: 'correct_answers', totalQuestions: 15, maxScore: 2.5, subsections: [] },
      { id: generateId('sec'), name: 'Grammar', type: 'correct_answers', totalQuestions: 20, maxScore: 2.5, subsections: [] },
      { id: generateId('sec'), name: 'Writing', type: 'manual', maxScore: 2.5, subsections: [] },
    ],
  });

  const sectionSum = useMemo(() => {
    if (!editingExam) return 0;
    return editingExam.sections.reduce((acc, s) => acc + (Number(s.maxScore) || 0), 0);
  }, [editingExam]);

  const isSumValid = editingExam ? Math.abs(sectionSum - (Number(editingExam.maxGrade) || 0)) < 0.001 : true;

  const examHasGrades = (examId) => {
    return Object.values(examGrades).some(g => g.examId === examId && g.status && g.status !== 'pending');
  };

  const updateSection = (secId, patch) => {
    setEditingExam(prev => ({
      ...prev,
      sections: prev.sections.map(s => {
        if (s.id !== secId) return s;
        const updated = { ...s, ...patch };
        if (updated.subsections && updated.subsections.length > 0) {
          updated.maxScore = updated.subsections.reduce((sum, sub) => sum + (Number(sub.maxScore) || 0), 0);
        }
        return updated;
      }),
    }));
  };

  const addSubsection = (secId) => {
    setEditingExam(prev => ({
      ...prev,
      sections: prev.sections.map(s => {
        if (s.id !== secId) return s;
        const subs = [
          ...(s.subsections || []),
          { id: generateId('sub'), name: `Exercise ${(s.subsections?.length || 0) + 1}`, type: 'correct_answers', totalQuestions: 10, maxScore: 1.0 },
        ];
        const newMax = subs.reduce((sum, x) => sum + (Number(x.maxScore) || 0), 0);
        return { ...s, subsections: subs, maxScore: newMax };
      }),
    }));
  };

  const handleSave = (asTemplate = false) => {
    if (!editingExam.name.trim()) {
      showToast('Please enter an exam name.', 'error');
      return;
    }
    if (!isSumValid) {
      showToast(t.exams.sumMismatch.replace('{sum}', sectionSum.toFixed(2)).replace('{max}', editingExam.maxGrade), 'error');
      return;
    }
    const payload = asTemplate
      ? { ...editingExam, id: generateId('tpl') }
      : editingExam;
    onSaveExam(payload, asTemplate);
    if (!asTemplate) setEditingExam(null);
    showToast(asTemplate ? 'Template saved!' : 'Exam saved successfully!');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t.exams.title}</h1>
          <p className="text-sm text-slate-500 mt-0.5">{t.exams.subtitle}</p>
        </div>
        {!editingExam && (
          <button
            onClick={() => setEditingExam(createEmptyExam())}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold flex items-center gap-2 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            {t.exams.newExam}
          </button>
        )}
      </div>

      {editingExam ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
            <h2 className="font-bold text-lg">{editingExam.name || t.exams.newExam}</h2>
            <button onClick={() => setEditingExam(null)} className="text-slate-400 hover:text-slate-600">
              <X className="w-5 h-5" />
            </button>
          </div>

          {examHasGrades(editingExam.id) && (
            <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-200 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{t.exams.editWarningWithGrades}</span>
            </div>
          )}

          {/* Exam Metadata */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium mb-1">{t.exams.examName} *</label>
              <input
                type="text"
                value={editingExam.name}
                onChange={e => setEditingExam({ ...editingExam, name: e.target.value })}
                placeholder="e.g., Midterm Exam — Units 1–4"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{t.exams.assignedGroup}</label>
              <select
                value={editingExam.groupId}
                onChange={e => setEditingExam({ ...editingExam, groupId: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              >
                {activeGroups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">{t.exams.date}</label>
              <input
                type="date"
                value={editingExam.date}
                onChange={e => setEditingExam({ ...editingExam, date: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{t.exams.unit}</label>
              <input
                type="text"
                value={editingExam.unit || ''}
                onChange={e => setEditingExam({ ...editingExam, unit: e.target.value })}
                placeholder="Unit 1 - 3"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{t.exams.period}</label>
              <select
                value={editingExam.period}
                onChange={e => setEditingExam({ ...editingExam, period: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              >
                {(settings.periods || ['2026-B']).map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">{t.exams.maxGrade}</label>
              <input
                type="number"
                step="0.5"
                min="1"
                value={editingExam.maxGrade}
                onChange={e => setEditingExam({ ...editingExam, maxGrade: Number(e.target.value) })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{t.exams.passingGrade}</label>
              <input
                type="number"
                step="0.5"
                min="0"
                value={editingExam.passingGrade}
                onChange={e => setEditingExam({ ...editingExam, passingGrade: Number(e.target.value) })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{t.exams.decimals}</label>
              <select
                value={editingExam.decimals}
                onChange={e => setEditingExam({ ...editingExam, decimals: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              >
                <option value={0}>0 (e.g., 9)</option>
                <option value={1}>1 (e.g., 8.5)</option>
                <option value={2}>2 (e.g., 8.50)</option>
              </select>
            </div>
          </div>

          {/* Sections Builder */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm">{t.exams.sections}</h3>
              <button
                type="button"
                onClick={() => setEditingExam(prev => ({
                  ...prev,
                  sections: [...prev.sections, { id: generateId('sec'), name: '', type: 'correct_answers', totalQuestions: 10, maxScore: 2.0, subsections: [] }]
                }))}
                className="px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300 text-xs font-semibold flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                {t.exams.addSection}
              </button>
            </div>

            <div className="space-y-3">
              {editingExam.sections.map((sec, idx) => {
                const hasSubs = sec.subsections && sec.subsections.length > 0;
                return (
                  <div key={sec.id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
                      <div className="sm:col-span-4">
                        <label className="block text-[11px] font-medium text-slate-500 mb-1">#{idx + 1} {t.exams.sectionName}</label>
                        <input
                          type="text"
                          value={sec.name}
                          onChange={e => updateSection(sec.id, { name: e.target.value })}
                          placeholder="Listening / Grammar / Speaking"
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                        />
                      </div>

                      <div className="sm:col-span-4">
                        <label className="block text-[11px] font-medium text-slate-500 mb-1">{t.exams.assessmentType}</label>
                        <select
                          value={sec.type}
                          disabled={hasSubs}
                          onChange={e => updateSection(sec.id, { type: e.target.value })}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                        >
                          <option value="correct_answers">{t.exams.typeCorrect}</option>
                          <option value="manual">{t.exams.typeManual}</option>
                          <option value="rubric">{t.exams.typeRubric}</option>
                        </select>
                      </div>

                      {!hasSubs && sec.type === 'correct_answers' && (
                        <div className="sm:col-span-2">
                          <label className="block text-[11px] font-medium text-slate-500 mb-1">{t.exams.totalQuestions}</label>
                          <input
                            type="number"
                            min="1"
                            value={sec.totalQuestions || 10}
                            onChange={e => updateSection(sec.id, { totalQuestions: Number(e.target.value) })}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                          />
                        </div>
                      )}

                      {!hasSubs && sec.type === 'rubric' && (
                        <div className="sm:col-span-2">
                          <label className="block text-[11px] font-medium text-slate-500 mb-1">{t.exams.selectRubric}</label>
                          <select
                            value={sec.rubricId || ''}
                            onChange={e => updateSection(sec.id, { rubricId: e.target.value })}
                            className="w-full px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                          >
                            <option value="">-- Rubric --</option>
                            {rubrics.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                          </select>
                        </div>
                      )}

                      {(!hasSubs && sec.type === 'manual') && <div className="sm:col-span-2" />}

                      <div className="sm:col-span-2 flex items-center gap-1.5">
                        <div className="flex-1">
                          <label className="block text-[11px] font-medium text-slate-500 mb-1">{t.exams.maxScore}</label>
                          <input
                            type="number"
                            step="0.25"
                            min="0.1"
                            disabled={hasSubs}
                            value={sec.maxScore}
                            onChange={e => updateSection(sec.id, { maxScore: Number(e.target.value) })}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => setEditingExam(prev => ({ ...prev, sections: prev.sections.filter(s => s.id !== sec.id) }))}
                          className="mt-5 p-1.5 text-slate-400 hover:text-rose-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Subsections list */}
                    {hasSubs && (
                      <div className="pl-4 border-l-2 border-indigo-300 dark:border-indigo-700 space-y-2">
                        {sec.subsections.map((sub) => (
                          <div key={sub.id} className="grid grid-cols-12 gap-2 items-center">
                            <input
                              type="text"
                              value={sub.name}
                              onChange={e => {
                                const subs = sec.subsections.map(x => x.id === sub.id ? { ...x, name: e.target.value } : x);
                                updateSection(sec.id, { subsections: subs });
                              }}
                              className="col-span-5 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                            />
                            <input
                              type="number"
                              min="1"
                              value={sub.totalQuestions || 10}
                              onChange={e => {
                                const subs = sec.subsections.map(x => x.id === sub.id ? { ...x, totalQuestions: Number(e.target.value) } : x);
                                updateSection(sec.id, { subsections: subs });
                              }}
                              className="col-span-3 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                              placeholder="Questions"
                            />
                            <input
                              type="number"
                              step="0.25"
                              value={sub.maxScore}
                              onChange={e => {
                                const subs = sec.subsections.map(x => x.id === sub.id ? { ...x, maxScore: Number(e.target.value) } : x);
                                updateSection(sec.id, { subsections: subs });
                              }}
                              className="col-span-3 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                              placeholder="Points"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const subs = sec.subsections.filter(x => x.id !== sub.id);
                                updateSection(sec.id, { subsections: subs });
                              }}
                              className="col-span-1 text-slate-400 hover:text-rose-600"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    <div>
                      <button
                        type="button"
                        onClick={() => addSubsection(sec.id)}
                        className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                      >
                        + {t.exams.addSubsection}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Section Sum Verification Banner */}
            <div className={`p-3 rounded-xl text-xs font-semibold flex items-center justify-between ${
              isSumValid
                ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                : 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
            }`}>
              <span>
                {isSumValid
                  ? t.exams.sumMatch.replace('{sum}', sectionSum.toFixed(2)).replace('{max}', editingExam.maxGrade)
                  : t.exams.sumMismatch.replace('{sum}', sectionSum.toFixed(2)).replace('{max}', editingExam.maxGrade)}
              </span>
              <span>{sectionSum.toFixed(2)} / {editingExam.maxGrade}</span>
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setEditingExam(null)}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium"
            >
              {t.common.cancel}
            </button>
            <button
              type="button"
              onClick={() => handleSave(true)}
              className="px-4 py-2 rounded-xl border border-indigo-200 dark:border-indigo-800 text-indigo-600 dark:text-indigo-300 text-xs font-semibold"
            >
              {t.exams.saveTemplate}
            </button>
            <button
              type="button"
              onClick={() => handleSave(false)}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm"
            >
              {t.exams.saveExam}
            </button>
          </div>
        </div>
      ) : (
        /* Saved Exams & Templates List */
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {exams.filter(e => !e.archived).map(ex => {
              const grp = groups.find(g => g.id === ex.groupId);
              return (
                <div key={ex.id} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-2xs flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                        {grp?.name || 'Group'}
                      </span>
                      <span className="text-xs text-slate-400">{ex.date}</span>
                    </div>
                    <h3 className="font-bold text-base mt-2">{ex.name}</h3>
                    <div className="flex flex-wrap gap-1.5 mt-2.5">
                      {(ex.sections || []).map(s => (
                        <span key={s.id} className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                          {s.name}: {s.type === 'correct_answers' ? `${s.totalQuestions}q` : s.type} ({s.maxScore}pts)
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setEditingExam(ex)}
                        className="p-2 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                        title={t.exams.editExam}
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          onSaveExam({ ...ex, id: generateId('exm'), name: `${ex.name} (Copy)` }, false);
                          showToast('Exam duplicated.');
                        }}
                        className="p-2 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                        title={t.exams.duplicate}
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          setAssignGroupModalExam(ex);
                          setTargetAssignGroupId(activeGroups.find(g => g.id !== ex.groupId)?.id || activeGroups[0]?.id || '');
                        }}
                        className="p-2 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                        title={t.exams.assignOtherGroup}
                      >
                        <Users className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          onDeleteExam(ex.id);
                          showToast('Exam deleted.');
                        }}
                        className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                        title={t.common.delete}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <button
                      onClick={() => onGradeExam(ex.id, ex.groupId)}
                      className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5"
                    >
                      <Zap className="w-3.5 h-3.5" />
                      {t.exams.gradeNow}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {templates.length > 0 && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
              <h3 className="font-bold text-sm mb-3">{t.exams.templates}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {templates.map(tpl => (
                  <div key={tpl.id} className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-xs">{tpl.name}</div>
                      <div className="text-[11px] text-slate-400">{tpl.sections?.length || 0} sections • {tpl.maxGrade} pts</div>
                    </div>
                    <button
                      onClick={() => setEditingExam({ ...tpl, id: generateId('exm'), groupId: activeGroups[0]?.id || '' })}
                      className="px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300 text-xs font-semibold"
                    >
                      Use
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Assign Exam to Another Group Modal */}
      {assignGroupModalExam && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
            <h3 className="font-bold text-base">{t.exams.assignOtherGroup}</h3>
            <select
              value={targetAssignGroupId}
              onChange={e => setTargetAssignGroupId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            >
              {activeGroups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
            </select>
            <div className="flex justify-end gap-2">
              <button onClick={() => setAssignGroupModalExam(null)} className="px-4 py-2 rounded-xl border text-xs">{t.common.cancel}</button>
              <button
                onClick={() => {
                  onSaveExam({ ...assignGroupModalExam, id: generateId('exm'), groupId: targetAssignGroupId }, false);
                  setAssignGroupModalExam(null);
                  showToast('Exam assigned to selected group.');
                }}
                className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold"
              >
                {t.common.confirm}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   13. QUICK GRADING VIEW (FLAGSHIP HIGH-SPEED EXAM GRADING WORKFLOW)
============================================================================ */
function QuickGradingView({
  t, groups, students, exams, examGrades, rubrics, rubricsMap, settings,
  selectedGroupId, setSelectedGroupId, selectedExamId, setSelectedExamId,
  onSaveGrade, onExit, showToast
}) {
  const activeGroups = groups.filter(g => !g.archived);
  const groupExams = exams.filter(e => !e.archived && (!selectedGroupId || e.groupId === selectedGroupId));
  const currentExam = exams.find(e => e.id === selectedExamId) || groupExams[0];
  const groupStudents = useMemo(() => {
    const gid = currentExam?.groupId || selectedGroupId;
    return students
      .filter(s => s.groupId === gid && s.active)
      .sort((a, b) => (a.listNumber || 0) - (b.listNumber || 0));
  }, [students, currentExam, selectedGroupId]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [draftSections, setDraftSections] = useState({});
  const [undoStack, setUndoStack] = useState([]);
  const [rubricEvalSection, setRubricEvalSection] = useState(null);
  const firstInputRef = useRef(null);

  useEffect(() => {
    if (currentExam && currentExam.id !== selectedExamId) {
      setSelectedExamId(currentExam.id);
    }
  }, [currentExam, selectedExamId, setSelectedExamId]);

  // Clamp index if student count changes
  useEffect(() => {
    if (currentIndex >= groupStudents.length) {
      setCurrentIndex(Math.max(0, groupStudents.length - 1));
    }
  }, [groupStudents.length, currentIndex]);

  const currentStudent = groupStudents[currentIndex];

  // Load current student's existing grade record into local draft state
  useEffect(() => {
    if (!currentExam || !currentStudent) {
      setDraftSections({});
      return;
    }
    const existing = examGrades[`${currentExam.id}_${currentStudent.id}`];
    setDraftSections(existing?.sections ? JSON.parse(JSON.stringify(existing.sections)) : {});
    setTimeout(() => {
      if (firstInputRef.current) firstInputRef.current.focus();
    }, 40);
  }, [currentExam?.id, currentStudent?.id]);

  // Real-time grade calculation from draftSections
  const liveCalc = useMemo(() => {
    if (!currentExam) return { finalGrade: null, sectionScores: {}, isComplete: false };
    return calculateExamGrade(currentExam, { status: 'graded', sections: draftSections }, rubricsMap);
  }, [currentExam, draftSections, rubricsMap]);

  const gradedProgressCount = useMemo(() => {
    if (!currentExam) return 0;
    return groupStudents.filter(stu => {
      const rec = examGrades[`${currentExam.id}_${stu.id}`];
      return rec && (rec.status === 'graded' || rec.status === 'absent' || rec.status === 'excused');
    }).length;
  }, [currentExam, groupStudents, examGrades]);

  const updateLeafValue = (secId, rawStr, maxLimit, subId = null) => {
    if (rawStr === '') {
      setDraftSections(prev => {
        const next = { ...prev };
        if (subId) {
          next[secId] = { ...(next[secId] || {}), [subId]: '' };
        } else {
          next[secId] = '';
        }
        return next;
      });
      return;
    }
    const num = Number(rawStr);
    if (Number.isNaN(num)) return;
    // Prevent negative or exceeding max
    const clamped = Math.max(0, Math.min(maxLimit, num));
    setDraftSections(prev => {
      const next = { ...prev };
      if (subId) {
        next[secId] = { ...(next[secId] || {}), [subId]: clamped };
      } else {
        next[secId] = clamped;
      }
      return next;
    });
  };

  const advanceToNextPending = (fromIndex) => {
    if (!currentExam || groupStudents.length === 0) return;
    // Find next ungraded student after currentIndex
    for (let offset = 1; offset <= groupStudents.length; offset++) {
      const idx = (fromIndex + offset) % groupStudents.length;
      const stu = groupStudents[idx];
      const rec = examGrades[`${currentExam.id}_${stu.id}`];
      if (!rec || rec.status === 'pending' || rec.status === 'draft') {
        setCurrentIndex(idx);
        return;
      }
    }
    // All graded -> move sequentially
    if (fromIndex + 1 < groupStudents.length) {
      setCurrentIndex(fromIndex + 1);
    }
  };

  const commitGradeAndNext = (overrideStatus = null) => {
    if (!currentExam || !currentStudent) return;
    const prevRec = examGrades[`${currentExam.id}_${currentStudent.id}`] || null;
    setUndoStack(prev => [...prev.slice(-14), { key: `${currentExam.id}_${currentStudent.id}`, prevRec, index: currentIndex }]);

    const status = overrideStatus || (liveCalc.isComplete ? 'graded' : liveCalc.finalGrade !== null ? 'draft' : 'pending');
    onSaveGrade({
      id: `${currentExam.id}_${currentStudent.id}`,
      examId: currentExam.id,
      groupId: currentExam.groupId,
      studentId: currentStudent.id,
      status,
      sections: overrideStatus === 'absent' || overrideStatus === 'excused' ? {} : draftSections,
    });
    advanceToNextPending(currentIndex);
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const last = undoStack[undoStack.length - 1];
    setUndoStack(prev => prev.slice(0, -1));
    if (last.prevRec) {
      onSaveGrade(last.prevRec);
    } else {
      onSaveGrade({
        id: last.key,
        examId: currentExam.id,
        groupId: currentExam.groupId,
        studentId: groupStudents[last.index]?.id,
        status: 'pending',
        sections: {},
      });
    }
    setCurrentIndex(last.index);
    showToast('Last grade change undone.');
  };

  if (!currentExam || groupStudents.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center space-y-3">
        <Zap className="w-8 h-8 text-indigo-600 mx-auto" />
        <h2 className="font-bold text-lg">{t.grading.quickTitle}</h2>
        <p className="text-sm text-slate-500">Select or create a group with students and an exam to start rapid grading.</p>
      </div>
    );
  }

  const existingStatus = examGrades[`${currentExam.id}_${currentStudent?.id}`]?.status || 'pending';
  const decimals = currentExam.decimals ?? settings.defaultDecimals ?? 2;

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      {/* Top Exam & Group Selector + Progress */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={currentExam.groupId}
              onChange={e => {
                setSelectedGroupId(e.target.value);
                const firstEx = exams.find(x => x.groupId === e.target.value && !x.archived);
                if (firstEx) setSelectedExamId(firstEx.id);
                setCurrentIndex(0);
              }}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold"
            >
              {activeGroups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
            </select>

            <select
              value={currentExam.id}
              onChange={e => { setSelectedExamId(e.target.value); setCurrentIndex(0); }}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold"
            >
              {exams.filter(e => !e.archived && e.groupId === currentExam.groupId).map(ex => (
                <option key={ex.id} value={ex.id}>{ex.name}</option>
              ))}
            </select>
          </div>

          <div className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
            {gradedProgressCount} of {groupStudents.length} students graded
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-indigo-600 rounded-full transition-all duration-300"
            style={{ width: `${groupStudents.length > 0 ? (gradedProgressCount / groupStudents.length) * 100 : 0}%` }}
          />
        </div>

        {/* Direct Student Quick-Jump Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {groupStudents.map((stu, idx) => {
            const rec = examGrades[`${currentExam.id}_${stu.id}`];
            const st = rec?.status || 'pending';
            const isCurr = idx === currentIndex;
            return (
              <button
                key={stu.id}
                onClick={() => setCurrentIndex(idx)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium shrink-0 border transition ${
                  isCurr
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs'
                    : st === 'graded'
                    ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                    : st === 'absent' || st === 'excused'
                    ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                }`}
              >
                {stu.listNumber}. {stu.fullName.split(' ')[0]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Active Student Card with Sticky Live Final Grade */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          commitGradeAndNext();
        }}
        className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden"
      >
        {/* Sticky Student Header + Real-Time Final Grade */}
        <div className="sticky top-0 z-20 bg-slate-900 dark:bg-slate-950 text-white px-5 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-md bg-indigo-600 text-xs font-bold">
                #{currentStudent.listNumber}
              </span>
              <h2 className="font-bold text-lg sm:text-xl">{currentStudent.fullName}</h2>
              {existingStatus !== 'pending' && (
                <span className="text-[11px] uppercase px-2 py-0.5 rounded-full bg-white/15 font-semibold">
                  {existingStatus}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-0.5">{t.grading.shortcutsHint}</p>
          </div>

          <div className="text-right">
            <div className="text-[11px] uppercase tracking-wider text-indigo-300 font-semibold">
              {t.grading.finalGrade}
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {liveCalc.finalGrade !== null
                ? formatGrade(liveCalc.finalGrade, decimals, settings.roundingRule)
                : '—'}{' '}
              <span className="text-sm font-normal text-slate-400">/ {currentExam.maxGrade}</span>
            </div>
          </div>
        </div>

        {/* Exam Sections Inputs */}
        <div className="p-5 sm:p-6 divide-y divide-slate-100 dark:divide-slate-800">
          {currentExam.sections.map((sec, sIdx) => {
            const secRes = liveCalc.sectionScores[sec.id] || { score: null, maxScore: sec.maxScore };
            const hasSubs = sec.subsections && sec.subsections.length > 0;

            return (
              <div key={sec.id} className="py-4 first:pt-0 last:pb-0 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-base text-slate-900 dark:text-white">{sec.name}</h3>
                    {sec.instructions && <p className="text-xs text-slate-500">{sec.instructions}</p>}
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400">
                      {secRes.score !== null ? formatGrade(secRes.score, decimals, settings.roundingRule) : '—'}
                    </span>
                    <span className="text-xs text-slate-400"> / {Number(sec.maxScore).toFixed(decimals)} {t.grading.points}</span>
                  </div>
                </div>

                {hasSubs ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pl-3 border-l-2 border-indigo-200 dark:border-indigo-800">
                    {sec.subsections.map((sub, subIdx) => {
                      const val = draftSections[sec.id]?.[sub.id] ?? '';
                      const maxQ = sub.totalQuestions || sub.maxScore;
                      return (
                        <div key={sub.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 space-y-2">
                          <div className="flex justify-between text-xs font-semibold">
                            <span>{sub.name}</span>
                            <span className="text-slate-400">/ {maxQ}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <input
                              ref={sIdx === 0 && subIdx === 0 ? firstInputRef : null}
                              type="number"
                              step="any"
                              min="0"
                              max={maxQ}
                              value={val}
                              onChange={e => updateLeafValue(sec.id, e.target.value, maxQ, sub.id)}
                              placeholder="—"
                              className="w-20 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-center font-bold text-base focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                            <button
                              type="button"
                              onClick={() => updateLeafValue(sec.id, String(maxQ), maxQ, sub.id)}
                              className="px-2.5 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-semibold"
                            >
                              All
                            </button>
                            <button
                              type="button"
                              onClick={() => updateLeafValue(sec.id, '0', maxQ, sub.id)}
                              className="px-2.5 py-2 rounded-xl bg-slate-200/70 dark:bg-slate-700 text-xs font-semibold"
                            >
                              0
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : sec.type === 'correct_answers' ? (
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateLeafValue(sec.id, String(Math.max(0, (Number(draftSections[sec.id]) || 0) - 1)), sec.totalQuestions)}
                        className="w-10 h-10 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-95 transition"
                      >
                        <Minus className="w-4 h-4" />
                      </button>

                      <input
                        ref={sIdx === 0 ? firstInputRef : null}
                        type="number"
                        step="1"
                        min="0"
                        max={sec.totalQuestions}
                        value={draftSections[sec.id] ?? ''}
                        onChange={e => updateLeafValue(sec.id, e.target.value, sec.totalQuestions)}
                        placeholder="—"
                        className="w-24 h-11 px-3 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 text-center font-bold text-lg focus:outline-none focus:border-indigo-600"
                      />

                      <button
                        type="button"
                        onClick={() => updateLeafValue(sec.id, String(Math.min(sec.totalQuestions, (Number(draftSections[sec.id]) || 0) + 1)), sec.totalQuestions)}
                        className="w-10 h-10 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-95 transition"
                      >
                        <Plus className="w-4 h-4" />
                      </button>

                      <span className="text-xs font-medium text-slate-500 ml-1">
                        / {sec.totalQuestions} {t.grading.correctOf}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateLeafValue(sec.id, String(sec.totalQuestions), sec.totalQuestions)}
                        className="px-3.5 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-semibold hover:bg-emerald-100 transition"
                      >
                        {t.grading.allCorrect} ({sec.totalQuestions})
                      </button>
                      <button
                        type="button"
                        onClick={() => updateLeafValue(sec.id, '0', sec.totalQuestions)}
                        className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold hover:bg-slate-200 transition"
                      >
                        {t.grading.zero}
                      </button>
                    </div>
                  </div>
                ) : sec.type === 'rubric' ? (
                  <div className="flex flex-wrap items-center gap-3">
                    <input
                      ref={sIdx === 0 ? firstInputRef : null}
                      type="number"
                      step="0.1"
                      min="0"
                      max={rubricsMap[sec.rubricId]?.criteria.reduce((a, c) => a + c.maxScore, 0) || sec.maxScore}
                      value={typeof draftSections[sec.id] === 'object' ? draftSections[sec.id]?.value ?? '' : draftSections[sec.id] ?? ''}
                      onChange={e => updateLeafValue(sec.id, e.target.value, rubricsMap[sec.rubricId]?.criteria.reduce((a, c) => a + c.maxScore, 0) || sec.maxScore)}
                      placeholder="Rubric score"
                      className="w-28 h-11 px-3 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 text-center font-bold text-base"
                    />
                    {rubricsMap[sec.rubricId] && (
                      <button
                        type="button"
                        onClick={() => setRubricEvalSection(sec)}
                        className="px-4 py-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-xs font-semibold flex items-center gap-1.5"
                      >
                        <CheckSquare className="w-4 h-4" />
                        Open Rubric Matrix
                      </button>
                    )}
                  </div>
                ) : (
                  /* Manual Score */
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <input
                        ref={sIdx === 0 ? firstInputRef : null}
                        type="number"
                        step="0.05"
                        min="0"
                        max={sec.maxScore}
                        value={draftSections[sec.id] ?? ''}
                        onChange={e => updateLeafValue(sec.id, e.target.value, sec.maxScore)}
                        placeholder="0.00"
                        className="w-28 h-11 px-3 rounded-xl border-2 border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 text-center font-bold text-lg focus:outline-none focus:border-indigo-600"
                      />
                      <span className="text-xs text-slate-500">/ {sec.maxScore} {t.grading.points}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateLeafValue(sec.id, String(sec.maxScore), sec.maxScore)}
                        className="px-3.5 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-semibold"
                      >
                        Max ({sec.maxScore})
                      </button>
                      <button
                        type="button"
                        onClick={() => updateLeafValue(sec.id, '0', sec.maxScore)}
                        className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold"
                      >
                        {t.grading.zero}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Action Controls Footer */}
        <div className="bg-slate-50 dark:bg-slate-800/60 px-5 py-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex(i => Math.max(0, i - 1))}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold flex items-center gap-1 disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
              {t.grading.prevStudent}
            </button>

            <button
              type="button"
              onClick={() => commitGradeAndNext('absent')}
              className="px-3 py-2.5 rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 text-xs font-semibold"
            >
              {t.grading.markAbsent}
            </button>

            <button
              type="button"
              onClick={() => commitGradeAndNext('excused')}
              className="px-3 py-2.5 rounded-xl border border-sky-200 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/40 text-sky-800 dark:text-sky-300 text-xs font-semibold"
            >
              {t.grading.markExcused}
            </button>

            {undoStack.length > 0 && (
              <button
                type="button"
                onClick={handleUndo}
                className="px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold flex items-center gap-1"
              >
                <Undo2 className="w-3.5 h-3.5" />
                {t.grading.undo}
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (liveCalc.finalGrade !== null) {
                  onSaveGrade({
                    id: `${currentExam.id}_${currentStudent.id}`,
                    examId: currentExam.id,
                    groupId: currentExam.groupId,
                    studentId: currentStudent.id,
                    status: liveCalc.isComplete ? 'graded' : 'draft',
                    sections: draftSections,
                  });
                }
                onExit();
              }}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
            >
              {t.grading.saveExit}
            </button>

            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold flex items-center gap-2 shadow-sm transition"
            >
              {t.grading.saveNext}
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </form>

      {/* Inline Rubric Grader Modal for Exam Rubric Section */}
      {rubricEvalSection && rubricsMap[rubricEvalSection.rubricId] && (
        <RubricInlinePopup
          rubric={rubricsMap[rubricEvalSection.rubricId]}
          studentName={currentStudent.fullName}
          onClose={() => setRubricEvalSection(null)}
          onApplyScore={(totalRubricScore, rubricMax) => {
            setDraftSections(prev => ({
              ...prev,
              [rubricEvalSection.id]: { value: totalRubricScore, rubricMax },
            }));
            setRubricEvalSection(null);
          }}
        />
      )}
    </div>
  );
}

function RubricInlinePopup({ rubric, studentName, onClose, onApplyScore }) {
  const [selections, setSelections] = useState({});
  const rubricMax = rubric.criteria.reduce((s, c) => s + (Number(c.maxScore) || 0), 0);
  const currentTotal = rubric.criteria.reduce((sum, crit) => {
    const lvlId = selections[crit.id];
    const lvl = rubric.levels.find(l => l.id === lvlId);
    if (!lvl) return sum;
    return sum + (crit.maxScore * (lvl.pct / 100));
  }, 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-3xl w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-base">{rubric.name} — {studentName}</h3>
            <p className="text-xs text-slate-500">Total: {currentTotal.toFixed(2)} / {rubricMax}</p>
          </div>
          <button onClick={onClose}><X className="w-5 h-5 text-slate-400" /></button>
        </div>

        <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
                <th className="p-3">Criterion</th>
                {rubric.levels.map(lvl => (
                  <th key={lvl.id} className="p-3">{lvl.label} ({lvl.pct}%)</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {rubric.criteria.map(crit => (
                <tr key={crit.id}>
                  <td className="p-3 font-semibold">{crit.name} ({crit.maxScore} pts)</td>
                  {rubric.levels.map(lvl => {
                    const active = selections[crit.id] === lvl.id;
                    return (
                      <td key={lvl.id} className="p-2">
                        <button
                          type="button"
                          onClick={() => setSelections(prev => ({ ...prev, [crit.id]: lvl.id }))}
                          className={`w-full text-left p-2.5 rounded-lg border transition ${
                            active
                              ? 'bg-indigo-600 text-white border-indigo-600'
                              : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                          }`}
                        >
                          <div className="font-bold">{(crit.maxScore * (lvl.pct / 100)).toFixed(2)} pts</div>
                          <div className={`text-[11px] mt-0.5 ${active ? 'text-indigo-100' : 'text-slate-500'}`}>
                            {crit.descriptions?.[lvl.id] || ''}
                          </div>
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 rounded-xl border text-xs">Cancel</button>
          <button
            onClick={() => onApplyScore(currentTotal, rubricMax)}
            className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold"
          >
            Apply {currentTotal.toFixed(2)} pts
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   14. BULK GRADING VIEW (EXCEL-LIKE SPREADSHEET WITH MULTI-CELL PASTE)
============================================================================ */
function BulkGradingView({
  t, groups, students, exams, examGrades, rubricsMap, settings,
  selectedGroupId, setSelectedGroupId, selectedExamId, setSelectedExamId,
  onSaveGrade, onOpenStudentProfile, showToast
}) {
  const activeGroups = groups.filter(g => !g.archived);
  const currentExam = exams.find(e => e.id === selectedExamId) || exams.find(e => !e.archived && e.groupId === selectedGroupId) || exams.find(e => !e.archived);
  const groupStudents = useMemo(() => {
    const gid = currentExam?.groupId || selectedGroupId;
    return students
      .filter(s => s.groupId === gid && s.active)
      .sort((a, b) => (a.listNumber || 0) - (b.listNumber || 0));
  }, [students, currentExam, selectedGroupId]);

  const [viewMode, setViewMode] = useState('raw'); // 'raw' | 'points'
  const [search, setSearch] = useState('');
  const [pendingPastePreview, setPendingPastePreview] = useState(null);

  const visibleStudents = useMemo(() => {
    if (!search.trim()) return groupStudents;
    const q = search.toLowerCase();
    return groupStudents.filter(s => s.fullName.toLowerCase().includes(q));
  }, [groupStudents, search]);

  if (!currentExam) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center">
        <p className="text-sm text-slate-500">Create an exam first to use Bulk Grading.</p>
      </div>
    );
  }

  const leafSections = currentExam.sections || [];
  const decimals = currentExam.decimals ?? settings.defaultDecimals ?? 2;

  const handleCellChange = (student, section, rawStr) => {
    const key = `${currentExam.id}_${student.id}`;
    const existing = examGrades[key] || { id: key, examId: currentExam.id, groupId: currentExam.groupId, studentId: student.id, sections: {} };
    const nextSections = { ...(existing.sections || {}) };

    if (rawStr === '') {
      delete nextSections[section.id];
    } else {
      const num = Number(rawStr);
      if (Number.isNaN(num)) return;
      const limit = section.type === 'correct_answers' ? (section.totalQuestions || 100) : section.maxScore;
      nextSections[section.id] = Math.max(0, Math.min(limit, num));
    }

    const calc = calculateExamGrade(currentExam, { status: 'graded', sections: nextSections }, rubricsMap);
    onSaveGrade({
      ...existing,
      status: calc.isComplete ? 'graded' : calc.finalGrade !== null ? 'draft' : 'pending',
      sections: nextSections,
    });
  };

  // Multi-cell / column paste handler from Excel or Google Sheets
  const handleGridPaste = (e, startRowIdx, startColIdx) => {
    const clip = e.clipboardData?.getData('text/plain');
    if (!clip || (!clip.includes('\n') && !clip.includes('\t'))) return; // Single value -> allow default input paste
    e.preventDefault();

    const pastedRows = clip
      .trim()
      .split(/\r?\n/)
      .map(line => line.split('\t').map(cell => cell.trim()));

    const updates = [];
    pastedRows.forEach((cols, rOffset) => {
      const stu = visibleStudents[startRowIdx + rOffset];
      if (!stu) return;
      cols.forEach((cellVal, cOffset) => {
        const sec = leafSections[startColIdx + cOffset];
        if (!sec || cellVal === '') return;
        const num = Number(cellVal);
        if (Number.isNaN(num)) return;
        const limit = sec.type === 'correct_answers' ? (sec.totalQuestions || 100) : sec.maxScore;
        const clamped = Math.max(0, Math.min(limit, num));
        updates.push({
          studentId: stu.id,
          studentName: stu.fullName,
          sectionId: sec.id,
          sectionName: sec.name,
          value: clamped,
        });
      });
    });

    if (updates.length > 0) {
      setPendingPastePreview(updates);
    }
  };

  const applyPasteUpdates = () => {
    if (!pendingPastePreview) return;
    const groupedByStudent = {};
    pendingPastePreview.forEach(u => {
      if (!groupedByStudent[u.studentId]) groupedByStudent[u.studentId] = {};
      groupedByStudent[u.studentId][u.sectionId] = u.value;
    });

    Object.entries(groupedByStudent).forEach(([stuId, secUpdates]) => {
      const key = `${currentExam.id}_${stuId}`;
      const existing = examGrades[key] || { id: key, examId: currentExam.id, groupId: currentExam.groupId, studentId: stuId, sections: {} };
      const mergedSections = { ...(existing.sections || {}), ...secUpdates };
      const calc = calculateExamGrade(currentExam, { status: 'graded', sections: mergedSections }, rubricsMap);
      onSaveGrade({
        ...existing,
        status: calc.isComplete ? 'graded' : 'draft',
        sections: mergedSections,
      });
    });

    setPendingPastePreview(null);
    showToast(`Applied ${pendingPastePreview.length} pasted grades.`);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t.grading.bulkTitle}</h1>
          <p className="text-sm text-slate-500 mt-0.5">{t.grading.bulkSubtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={currentExam.groupId}
            onChange={e => {
              setSelectedGroupId(e.target.value);
              const ex = exams.find(x => x.groupId === e.target.value && !x.archived);
              if (ex) setSelectedExamId(ex.id);
            }}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
          >
            {activeGroups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
          </select>

          <select
            value={currentExam.id}
            onChange={e => setSelectedExamId(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
          >
            {exams.filter(e => !e.archived && e.groupId === currentExam.groupId).map(ex => (
              <option key={ex.id} value={ex.id}>{ex.name}</option>
            ))}
          </select>

          <button
            onClick={() => setViewMode(viewMode === 'raw' ? 'points' : 'raw')}
            className="px-3.5 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-xs font-semibold"
          >
            {t.grading.toggleViewMode}
          </button>
        </div>
      </div>

      {/* Controls & Search */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="text-xs font-medium text-slate-500">
          {viewMode === 'raw' ? t.grading.showModeRaw : t.grading.showModePoints} • <span className="text-indigo-600 dark:text-indigo-400">{t.grading.pasteExcelHint}</span>
        </div>
        <div className="relative w-56">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={t.students.searchStudents}
            className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
          />
        </div>
      </div>

      {/* Excel-style Spreadsheet Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead className="bg-slate-50 dark:bg-slate-800/90 border-b border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <tr>
              <th className="py-3 px-3 w-12 sticky left-0 bg-slate-50 dark:bg-slate-800 z-10">#</th>
              <th className="py-3 px-4 min-w-[200px] sticky left-12 bg-slate-50 dark:bg-slate-800 z-10 border-r border-slate-200 dark:border-slate-700">
                Student
              </th>
              {leafSections.map(sec => (
                <th key={sec.id} className="py-3 px-3 text-center min-w-[120px]">
                  <div>{sec.name}</div>
                  <div className="text-[10px] font-normal text-slate-400">
                    {sec.type === 'correct_answers' ? `/${sec.totalQuestions} q` : `/${sec.maxScore} pts`}
                  </div>
                </th>
              ))}
              <th className="py-3 px-4 text-center min-w-[110px] bg-indigo-50/50 dark:bg-indigo-950/30">
                Final /{currentExam.maxGrade}
              </th>
              <th className="py-3 px-3 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {visibleStudents.map((stu, rIdx) => {
              const gRec = examGrades[`${currentExam.id}_${stu.id}`];
              const calc = calculateExamGrade(currentExam, gRec, rubricsMap);
              const passed = calc.finalGrade !== null && calc.finalGrade >= (Number(currentExam.passingGrade) || 6) - 1e-9;

              return (
                <tr key={stu.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                  <td className="py-2 px-3 font-mono text-xs text-slate-400 sticky left-0 bg-white dark:bg-slate-900 z-10">
                    {stu.listNumber}
                  </td>
                  <td className="py-2 px-4 font-medium sticky left-12 bg-white dark:bg-slate-900 z-10 border-r border-slate-100 dark:border-slate-800">
                    <button
                      onClick={() => onOpenStudentProfile(stu.id)}
                      className="text-left hover:text-indigo-600 font-semibold truncate max-w-[190px] block"
                    >
                      {stu.fullName}
                    </button>
                  </td>

                  {leafSections.map((sec, cIdx) => {
                    const rawVal = gRec?.sections?.[sec.id];
                    const displayRaw = typeof rawVal === 'object' ? rawVal?.value ?? '' : rawVal ?? '';
                    const secScore = calc.sectionScores[sec.id]?.score;

                    return (
                      <td key={sec.id} className="p-1.5 text-center">
                        {viewMode === 'raw' ? (
                          <input
                            type="number"
                            step="any"
                            min="0"
                            max={sec.type === 'correct_answers' ? sec.totalQuestions : sec.maxScore}
                            value={displayRaw}
                            onPaste={e => handleGridPaste(e, rIdx, cIdx)}
                            onChange={e => handleCellChange(stu, sec, e.target.value)}
                            placeholder="—"
                            className="w-20 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-center font-semibold text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          />
                        ) : (
                          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                            {secScore !== null && secScore !== undefined ? formatGrade(secScore, decimals, settings.roundingRule) : '—'}
                          </span>
                        )}
                      </td>
                    );
                  })}

                  <td className="py-2 px-4 text-center font-bold bg-indigo-50/30 dark:bg-indigo-950/20">
                    {calc.finalGrade !== null ? (
                      <span className={passed ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
                        {formatGrade(calc.finalGrade, decimals, settings.roundingRule)}
                      </span>
                    ) : (
                      <span className="text-xs font-normal text-slate-400">Pending</span>
                    )}
                  </td>

                  <td className="py-2 px-3 text-center">
                    <select
                      value={gRec?.status || 'pending'}
                      onChange={e => {
                        const st = e.target.value;
                        onSaveGrade({
                          id: `${currentExam.id}_${stu.id}`,
                          examId: currentExam.id,
                          groupId: currentExam.groupId,
                          studentId: stu.id,
                          status: st,
                          sections: st === 'absent' || st === 'excused' ? {} : (gRec?.sections || {}),
                        });
                      }}
                      className="text-[11px] font-semibold px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                    >
                      <option value="pending">Pending</option>
                      <option value="graded">Graded</option>
                      <option value="absent">Absent</option>
                      <option value="excused">Excused</option>
                    </select>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Paste Overwrite Preview Modal */}
      {pendingPastePreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full p-6 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
            <h3 className="font-bold text-base">{t.grading.pastePreviewTitle}</h3>
            <p className="text-xs text-slate-500">{t.grading.pastePreviewDesc} ({pendingPastePreview.length} cells)</p>
            <div className="max-h-56 overflow-y-auto border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {pendingPastePreview.map((u, idx) => (
                <div key={idx} className="px-3 py-2 flex justify-between">
                  <span className="font-medium">{u.studentName} — {u.sectionName}</span>
                  <span className="font-bold text-indigo-600">{u.value}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => setPendingPastePreview(null)} className="px-4 py-2 rounded-xl border text-xs">{t.common.cancel}</button>
              <button onClick={applyPasteUpdates} className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold">
                {t.grading.applyPaste}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   15. GRADEBOOK & FINAL GRADE CALCULATOR VIEW
============================================================================ */
function GradebookView({
  t, groups, students, exams, activities, examGrades, activityGrades, rubricsMap, settings,
  selectedGroupId, setSelectedGroupId, onSaveGroup, onSaveActivity, onSaveActivityGrade, onOpenStudentProfile, showToast
}) {
  const activeGroups = groups.filter(g => !g.archived);
  const currentGroup = groups.find(g => g.id === selectedGroupId) || activeGroups[0];
  const groupStudents = useMemo(() => {
    if (!currentGroup) return [];
    return students
      .filter(s => s.groupId === currentGroup.id && s.active)
      .sort((a, b) => (a.listNumber || 0) - (b.listNumber || 0));
  }, [students, currentGroup]);

  const [categoryFilter, setCategoryFilter] = useState('all');
  const [newActModal, setNewActModal] = useState(false);
  const [weightsModal, setWeightsModal] = useState(false);

  const [actForm, setActForm] = useState({ name: '', category: 'Homework', date: new Date().toISOString().slice(0, 10), maxScore: 10 });
  const [weightConfigDraft, setWeightConfigDraft] = useState(null);

  if (!currentGroup) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center">
        <p className="text-sm text-slate-500">Create a group first to open the Gradebook.</p>
      </div>
    );
  }

  const groupExams = exams.filter(e => e.groupId === currentGroup.id && !e.archived);
  const groupActs = activities.filter(a => a.groupId === currentGroup.id && (categoryFilter === 'all' || a.category === categoryFilter));

  const openWeightsEditor = () => {
    setWeightConfigDraft(
      JSON.parse(JSON.stringify(currentGroup.gradingConfig || {
        maxGrade: 10,
        passingGrade: 6,
        intraMode: 'equal',
        absentPolicy: 'exclude',
        missingPolicy: 'zero',
        excusedPolicy: 'exclude',
        weights: [
          { category: 'Exams', weight: 40 },
          { category: 'Homework', weight: 20 },
          { category: 'Projects', weight: 20 },
          { category: 'Classwork', weight: 10 },
          { category: 'Participation', weight: 10 },
        ],
      }))
    );
    setWeightsModal(true);
  };

  const weightTotal = weightConfigDraft
    ? weightConfigDraft.weights.reduce((s, w) => s + (Number(w.weight) || 0), 0)
    : 100;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t.gradebook.title}</h1>
          <p className="text-sm text-slate-500 mt-0.5">{t.gradebook.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={currentGroup.id}
            onChange={e => setSelectedGroupId(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
          >
            {activeGroups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
          </select>

          <select
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium"
          >
            <option value="all">{t.gradebook.allCategories}</option>
            {(settings.categories || []).map(c => <option key={c} value={c}>{c}</option>)}
          </select>

          <button
            onClick={openWeightsEditor}
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold flex items-center gap-1.5"
          >
            <Sliders className="w-3.5 h-3.5 text-indigo-600" />
            {t.gradebook.configureWeights}
          </button>

          <button
            onClick={() => setNewActModal(true)}
            className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            {t.gradebook.newActivity}
          </button>
        </div>
      </div>

      {/* Main Gradebook Ledger Matrix */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead className="bg-slate-50 dark:bg-slate-800/90 border-b border-slate-200 dark:border-slate-700 font-semibold text-slate-600 dark:text-slate-300">
            <tr>
              <th className="py-3 px-3 w-10 sticky left-0 bg-slate-50 dark:bg-slate-800 z-10">#</th>
              <th className="py-3 px-4 min-w-[190px] sticky left-10 bg-slate-50 dark:bg-slate-800 z-10 border-r border-slate-200 dark:border-slate-700">
                Student
              </th>
              {(categoryFilter === 'all' || categoryFilter === 'Exams') && groupExams.map(ex => (
                <th key={ex.id} className="py-3 px-3 text-center min-w-[120px] bg-indigo-50/40 dark:bg-indigo-950/20">
                  <div className="text-[10px] uppercase text-indigo-600 dark:text-indigo-400">Exam</div>
                  <div className="truncate max-w-[120px]">{ex.name}</div>
                </th>
              ))}
              {groupActs.map(act => (
                <th key={act.id} className="py-3 px-3 text-center min-w-[130px]">
                  <div className="text-[10px] uppercase text-slate-400">{act.category}</div>
                  <div className="truncate max-w-[120px]">{act.name} (/{act.maxScore})</div>
                </th>
              ))}
              <th className="py-3 px-4 text-center min-w-[130px] bg-emerald-50/50 dark:bg-emerald-950/20">
                {t.gradebook.weightedFinal}
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {groupStudents.map(stu => {
              const weightedRes = calculateWeightedCourseGrade({
                studentId: stu.id,
                group: currentGroup,
                exams,
                activities,
                examGrades,
                activityGrades,
                rubricsMap,
                settings,
              });

              return (
                <tr key={stu.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="py-2.5 px-3 font-mono text-slate-400 sticky left-0 bg-white dark:bg-slate-900 z-10">
                    {stu.listNumber}
                  </td>
                  <td className="py-2.5 px-4 font-semibold sticky left-10 bg-white dark:bg-slate-900 z-10 border-r border-slate-100 dark:border-slate-800">
                    <button onClick={() => onOpenStudentProfile(stu.id)} className="hover:text-indigo-600 text-left">
                      {stu.fullName}
                    </button>
                  </td>

                  {(categoryFilter === 'all' || categoryFilter === 'Exams') && groupExams.map(ex => {
                    const gRec = examGrades[`${ex.id}_${stu.id}`];
                    const calc = calculateExamGrade(ex, gRec, rubricsMap);
                    return (
                      <td key={ex.id} className="py-2 px-3 text-center font-semibold bg-indigo-50/20 dark:bg-indigo-950/10">
                        {calc.status === 'absent' ? (
                          <span className="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 text-[10px]">Absent</span>
                        ) : calc.status === 'excused' ? (
                          <span className="px-2 py-0.5 rounded bg-sky-100 dark:bg-sky-950 text-sky-800 dark:text-sky-300 text-[10px]">Excused</span>
                        ) : calc.finalGrade !== null ? (
                          formatGrade(calc.finalGrade, ex.decimals ?? 2, settings.roundingRule)
                        ) : (
                          <span className="text-slate-400 font-normal">Pending</span>
                        )}
                      </td>
                    );
                  })}

                  {groupActs.map(act => {
                    const aRec = activityGrades[`${act.id}_${stu.id}`] || { status: 'pending', score: '' };
                    return (
                      <td key={act.id} className="p-1.5 text-center">
                        <div className="inline-flex items-center gap-1">
                          <input
                            type="number"
                            step="any"
                            min="0"
                            max={act.maxScore}
                            disabled={aRec.status === 'absent' || aRec.status === 'excused'}
                            value={aRec.score ?? ''}
                            onChange={e => {
                              const raw = e.target.value;
                              const num = raw === '' ? '' : Math.max(0, Math.min(act.maxScore, Number(raw)));
                              onSaveActivityGrade({
                                id: `${act.id}_${stu.id}`,
                                activityId: act.id,
                                groupId: currentGroup.id,
                                studentId: stu.id,
                                score: num,
                                status: raw === '' ? 'pending' : 'graded',
                              });
                            }}
                            placeholder="—"
                            className="w-16 px-1.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-center font-semibold"
                          />
                          <select
                            value={aRec.status || 'pending'}
                            onChange={e => {
                              const st = e.target.value;
                              onSaveActivityGrade({
                                id: `${act.id}_${stu.id}`,
                                activityId: act.id,
                                groupId: currentGroup.id,
                                studentId: stu.id,
                                score: st === 'absent' || st === 'excused' ? '' : aRec.score,
                                status: st,
                              });
                            }}
                            className="text-[10px] px-1 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                            title="Status"
                          >
                            <option value="pending">P</option>
                            <option value="graded">G</option>
                            <option value="absent">A</option>
                            <option value="missing">M</option>
                            <option value="excused">E</option>
                          </select>
                        </div>
                      </td>
                    );
                  })}

                  <td className="py-2.5 px-4 text-center font-bold bg-emerald-50/30 dark:bg-emerald-950/10">
                    {weightedRes.finalGrade !== null ? (
                      <div className="flex flex-col items-center">
                        <span className={weightedRes.passing ? 'text-emerald-600 dark:text-emerald-400 text-sm' : 'text-rose-600 dark:text-rose-400 text-sm'}>
                          {formatGrade(weightedRes.finalGrade, settings.defaultDecimals, settings.roundingRule)}
                        </span>
                        <span className="text-[10px] font-normal text-slate-400">
                          {weightedRes.isComplete ? t.gradebook.complete : `${t.gradebook.provisional} (${Math.round(weightedRes.completionPct)}%)`}
                        </span>
                      </div>
                    ) : (
                      <span className="text-slate-400 font-normal">—</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Add Gradebook Activity Modal */}
      {newActModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <form
            onSubmit={e => {
              e.preventDefault();
              if (!actForm.name.trim()) return;
              onSaveActivity({
                id: generateId('act'),
                groupId: currentGroup.id,
                name: actForm.name.trim(),
                category: actForm.category,
                date: actForm.date,
                maxScore: Number(actForm.maxScore) || 10,
              });
              setActForm({ name: '', category: 'Homework', date: new Date().toISOString().slice(0, 10), maxScore: 10 });
              setNewActModal(false);
              showToast('Activity added to Gradebook.');
            }}
            className="bg-white dark:bg-slate-900 rounded-2xl max-w-md w-full p-6 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4"
          >
            <h3 className="font-bold text-base">{t.gradebook.newActivity}</h3>
            <div>
              <label className="block text-xs font-medium mb-1">{t.gradebook.activityName}</label>
              <input
                type="text"
                required
                value={actForm.name}
                onChange={e => setActForm({ ...actForm, name: e.target.value })}
                placeholder="e.g., Unit 3 Reading Comprehension"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">{t.gradebook.category}</label>
                <select
                  value={actForm.category}
                  onChange={e => setActForm({ ...actForm, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                >
                  {(settings.categories || []).map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">{t.gradebook.maxPoints}</label>
                <input
                  type="number"
                  step="0.5"
                  min="1"
                  value={actForm.maxScore}
                  onChange={e => setActForm({ ...actForm, maxScore: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setNewActModal(false)} className="px-4 py-2 rounded-xl border text-xs">{t.common.cancel}</button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold">{t.common.save}</button>
            </div>
          </form>
        </div>
      )}

      {/* Weighted Final Grade Calculator Configuration Modal */}
      {weightsModal && weightConfigDraft && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-lg w-full p-6 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base">{t.gradebook.configureWeights} — {currentGroup.name}</h3>
              <button onClick={() => setWeightsModal(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>

            <div className="space-y-2">
              {weightConfigDraft.weights.map((w, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <select
                    value={w.category}
                    onChange={e => {
                      const next = [...weightConfigDraft.weights];
                      next[idx].category = e.target.value;
                      setWeightConfigDraft({ ...weightConfigDraft, weights: next });
                    }}
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  >
                    {(settings.categories || []).map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={w.weight}
                    onChange={e => {
                      const next = [...weightConfigDraft.weights];
                      next[idx].weight = Number(e.target.value);
                      setWeightConfigDraft({ ...weightConfigDraft, weights: next });
                    }}
                    className="w-24 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-right"
                  />
                  <span className="text-xs font-bold">%</span>
                  <button
                    type="button"
                    onClick={() => {
                      const next = weightConfigDraft.weights.filter((_, i) => i !== idx);
                      setWeightConfigDraft({ ...weightConfigDraft, weights: next });
                    }}
                    className="text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => setWeightConfigDraft({
                  ...weightConfigDraft,
                  weights: [...weightConfigDraft.weights, { category: 'Quizzes', weight: 0 }]
                })}
                className="text-xs font-semibold text-indigo-600 hover:underline"
              >
                + Add Category Weight
              </button>
            </div>

            <div className={`p-2.5 rounded-xl text-xs font-bold flex justify-between ${
              Math.abs(weightTotal - 100) < 0.01 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
            }`}>
              <span>{t.gradebook.weightSum}</span>
              <span>{weightTotal}% / 100%</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-medium mb-1">{t.gradebook.absentPolicy}</label>
                <select
                  value={weightConfigDraft.absentPolicy}
                  onChange={e => setWeightConfigDraft({ ...weightConfigDraft, absentPolicy: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                >
                  <option value="exclude">{t.gradebook.policyExclude}</option>
                  <option value="zero">{t.gradebook.policyZero}</option>
                </select>
              </div>
              <div>
                <label className="block font-medium mb-1">{t.gradebook.missingPolicy}</label>
                <select
                  value={weightConfigDraft.missingPolicy}
                  onChange={e => setWeightConfigDraft({ ...weightConfigDraft, missingPolicy: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                >
                  <option value="zero">{t.gradebook.policyZero}</option>
                  <option value="exclude">{t.gradebook.policyExclude}</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setWeightsModal(false)} className="px-4 py-2 rounded-xl border text-xs">{t.common.cancel}</button>
              <button
                disabled={Math.abs(weightTotal - 100) > 0.01}
                onClick={() => {
                  onSaveGroup({ ...currentGroup, gradingConfig: weightConfigDraft });
                  setWeightsModal(false);
                  showToast('Grading weights updated.');
                }}
                className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold disabled:opacity-50"
              >
                {t.common.save}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   16. ASSESSMENT RUBRICS VIEW (BUILDER, EVALUATOR & PDF EXPORT)
============================================================================ */
function RubricsView({ t, rubrics, settings, onSaveRubric, showToast }) {
  const [editingRubric, setEditingRubric] = useState(null);
  const [evaluatingRubric, setEvaluatingRubric] = useState(null);
  const [evalSelections, setEvalSelections] = useState({});
  const [evalStudentName, setEvalStudentName] = useState('');
  const [evalFeedback, setEvalFeedback] = useState('');

  const createNewRubric = () => ({
    id: generateId('rub'),
    name: '',
    category: 'Writing',
    description: '',
    levels: [
      { id: 'lvl_4', label: 'Excellent', pct: 100 },
      { id: 'lvl_3', label: 'Good', pct: 80 },
      { id: 'lvl_2', label: 'Satisfactory', pct: 60 },
      { id: 'lvl_1', label: 'Needs Improvement', pct: 30 },
    ],
    criteria: [
      { id: generateId('crit'), name: 'Grammar', maxScore: 2.5, descriptions: { lvl_4: '', lvl_3: '', lvl_2: '', lvl_1: '' } },
      { id: generateId('crit'), name: 'Vocabulary', maxScore: 2.5, descriptions: { lvl_4: '', lvl_3: '', lvl_2: '', lvl_1: '' } },
      { id: generateId('crit'), name: 'Organization', maxScore: 2.5, descriptions: { lvl_4: '', lvl_3: '', lvl_2: '', lvl_1: '' } },
      { id: generateId('crit'), name: 'Task Completion', maxScore: 2.5, descriptions: { lvl_4: '', lvl_3: '', lvl_2: '', lvl_1: '' } },
    ],
  });

  const exportRubricToPdf = async (rubric, scoreSummary = null) => {
    const head = ['Criterion (Max)', ...rubric.levels.map(l => `${l.label} (${l.pct}%)`)];
    const body = rubric.criteria.map(c => [
      `${c.name} (${c.maxScore} pts)`,
      ...rubric.levels.map(l => `${(c.maxScore * (l.pct / 100)).toFixed(2)} pts — ${c.descriptions?.[l.id] || ''}`),
    ]);

    const JsPdfCtor = await getJsPdfEngine();
    if (JsPdfCtor) {
      const docPdf = new JsPdfCtor();
      docPdf.setFontSize(16);
      docPdf.setTextColor(79, 70, 229);
      docPdf.text(`GradeLab — ${rubric.name}`, 14, 18);
      docPdf.setFontSize(10);
      docPdf.setTextColor(100);
      docPdf.text(`Category: ${rubric.category} | Teacher: ${settings.teacherName || 'Educator'}`, 14, 25);
      if (scoreSummary) {
        docPdf.text(`Student: ${scoreSummary.studentName} | Score: ${scoreSummary.score.toFixed(2)} / ${scoreSummary.max}`, 14, 31);
      }

      if (typeof docPdf.autoTable === 'function') {
        docPdf.autoTable({
          startY: scoreSummary ? 36 : 30,
          head: [head],
          body,
          styles: { fontSize: 8, cellPadding: 3 },
          headStyles: { fillColor: [79, 70, 229] },
        });
      }

      if (scoreSummary?.feedback) {
        const finalY = (docPdf.lastAutoTable?.finalY || 90) + 8;
        docPdf.setFontSize(10);
        docPdf.setTextColor(30);
        docPdf.text(`Teacher Feedback: ${scoreSummary.feedback}`, 14, finalY, { maxWidth: 180 });
      }

      docPdf.save(`${rubric.name.replace(/\s+/g, '_')}.pdf`);
      showToast('Rubric PDF downloaded.');
      return;
    }

    openPrintableReportWindow({
      title: `GradeLab — ${rubric.name}`,
      subtitleLines: [
        `Category: ${rubric.category} | Teacher: ${settings.teacherName || 'Educator'}`,
        ...(scoreSummary ? [`Student: ${scoreSummary.studentName} | Score: ${scoreSummary.score.toFixed(2)} / ${scoreSummary.max}`] : []),
      ],
      headers: head,
      rows: body,
      footerNote: scoreSummary?.feedback ? `Teacher Feedback: ${scoreSummary.feedback}` : 'Generated by GradeLab',
    });
    showToast('Print-ready Rubric PDF view opened.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t.rubrics.title}</h1>
          <p className="text-sm text-slate-500 mt-0.5">{t.rubrics.subtitle}</p>
        </div>
        {!editingRubric && (
          <button
            onClick={() => setEditingRubric(createNewRubric())}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold flex items-center gap-2 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            {t.rubrics.newRubric}
          </button>
        )}
      </div>

      {editingRubric ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-lg">{editingRubric.name || t.rubrics.newRubric}</h2>
            <button onClick={() => setEditingRubric(null)}><X className="w-5 h-5 text-slate-400" /></button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">{t.rubrics.rubricName}</label>
              <input
                type="text"
                value={editingRubric.name}
                onChange={e => setEditingRubric({ ...editingRubric, name: e.target.value })}
                placeholder="e.g., B1 Speaking Presentation Rubric"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">{t.rubrics.rubricCategory}</label>
              <select
                value={editingRubric.category}
                onChange={e => setEditingRubric({ ...editingRubric, category: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              >
                {(settings.categories || ['Writing', 'Speaking', 'Projects']).map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="p-3 min-w-[160px]">Criterion & Max Pts</th>
                  {editingRubric.levels.map(lvl => (
                    <th key={lvl.id} className="p-3 min-w-[160px]">{lvl.label} ({lvl.pct}%)</th>
                  ))}
                  <th className="p-3 w-10"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {editingRubric.criteria.map((crit, cIdx) => (
                  <tr key={crit.id}>
                    <td className="p-2.5 space-y-1.5 align-top">
                      <input
                        type="text"
                        value={crit.name}
                        onChange={e => {
                          const next = [...editingRubric.criteria];
                          next[cIdx].name = e.target.value;
                          setEditingRubric({ ...editingRubric, criteria: next });
                        }}
                        placeholder="Criterion name"
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-semibold"
                      />
                      <input
                        type="number"
                        step="0.25"
                        value={crit.maxScore}
                        onChange={e => {
                          const next = [...editingRubric.criteria];
                          next[cIdx].maxScore = Number(e.target.value);
                          setEditingRubric({ ...editingRubric, criteria: next });
                        }}
                        className="w-24 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                      />
                    </td>
                    {editingRubric.levels.map(lvl => (
                      <td key={lvl.id} className="p-2 align-top">
                        <textarea
                          rows={2}
                          value={crit.descriptions?.[lvl.id] || ''}
                          onChange={e => {
                            const next = [...editingRubric.criteria];
                            next[cIdx].descriptions = { ...(next[cIdx].descriptions || {}), [lvl.id]: e.target.value };
                            setEditingRubric({ ...editingRubric, criteria: next });
                          }}
                          placeholder="Descriptor..."
                          className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-[11px]"
                        />
                      </td>
                    ))}
                    <td className="p-2 align-top">
                      <button
                        type="button"
                        onClick={() => setEditingRubric({
                          ...editingRubric,
                          criteria: editingRubric.criteria.filter((_, i) => i !== cIdx)
                        })}
                        className="text-slate-400 hover:text-rose-600 p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setEditingRubric({
                ...editingRubric,
                criteria: [...editingRubric.criteria, { id: generateId('crit'), name: '', maxScore: 2.5, descriptions: {} }]
              })}
              className="text-xs font-semibold text-indigo-600 hover:underline"
            >
              + {t.rubrics.addCriterion}
            </button>

            <div className="text-xs font-bold">
              {t.rubrics.totalRubricPoints}: {editingRubric.criteria.reduce((s, c) => s + (Number(c.maxScore) || 0), 0).toFixed(2)}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button onClick={() => setEditingRubric(null)} className="px-4 py-2 rounded-xl border text-xs">{t.common.cancel}</button>
            <button
              onClick={() => {
                if (!editingRubric.name.trim()) return;
                onSaveRubric(editingRubric);
                setEditingRubric(null);
                showToast('Rubric saved.');
              }}
              className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold"
            >
              {t.rubrics.saveRubric}
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {rubrics.map(rub => {
            const totalMax = rub.criteria.reduce((s, c) => s + (Number(c.maxScore) || 0), 0);
            return (
              <div key={rub.id} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-2xs flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                      {rub.category}
                    </span>
                    <span className="text-xs font-bold text-slate-500">{totalMax} pts</span>
                  </div>
                  <h3 className="font-bold text-base mt-2">{rub.name}</h3>
                  <p className="text-xs text-slate-500 mt-1">{rub.criteria.length} criteria • {rub.levels.length} performance levels</p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-1">
                    <button onClick={() => setEditingRubric(rub)} className="p-2 rounded-lg text-slate-500 hover:text-indigo-600" title="Edit">
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        onSaveRubric({ ...rub, id: generateId('rub'), name: `${rub.name} (Copy)` });
                        showToast('Rubric duplicated.');
                      }}
                      className="p-2 rounded-lg text-slate-500 hover:text-indigo-600"
                      title="Duplicate"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                    <button onClick={() => exportRubricToPdf(rub)} className="p-2 rounded-lg text-slate-500 hover:text-indigo-600" title={t.rubrics.exportPdf}>
                      <FileText className="w-4 h-4" />
                    </button>
                  </div>

                  <button
                    onClick={() => {
                      setEvaluatingRubric(rub);
                      setEvalSelections({});
                      setEvalStudentName('');
                      setEvalFeedback('');
                    }}
                    className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold"
                  >
                    {t.rubrics.gradeStudent}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Interactive Rubric Evaluation Modal */}
      {evaluatingRubric && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-4xl w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg">{evaluatingRubric.name}</h3>
              <button onClick={() => setEvaluatingRubric(null)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={evalStudentName}
                onChange={e => setEvalStudentName(e.target.value)}
                placeholder="Student Full Name..."
                className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
              <div className="flex items-center justify-end font-bold text-lg text-indigo-600">
                Score:{' '}
                {evaluatingRubric.criteria
                  .reduce((sum, c) => {
                    const lvl = evaluatingRubric.levels.find(l => l.id === evalSelections[c.id]);
                    return sum + (lvl ? c.maxScore * (lvl.pct / 100) : 0);
                  }, 0)
                  .toFixed(2)}{' '}
                / {evaluatingRubric.criteria.reduce((s, c) => s + Number(c.maxScore), 0)}
              </div>
            </div>

            <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
                    <th className="p-3">Criterion</th>
                    {evaluatingRubric.levels.map(l => <th key={l.id} className="p-3">{l.label}</th>)}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {evaluatingRubric.criteria.map(crit => (
                    <tr key={crit.id}>
                      <td className="p-3 font-semibold">{crit.name} ({crit.maxScore})</td>
                      {evaluatingRubric.levels.map(lvl => {
                        const active = evalSelections[crit.id] === lvl.id;
                        return (
                          <td key={lvl.id} className="p-2">
                            <button
                              type="button"
                              onClick={() => setEvalSelections(prev => ({ ...prev, [crit.id]: lvl.id }))}
                              className={`w-full text-left p-2.5 rounded-lg border transition ${
                                active ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700'
                              }`}
                            >
                              <div className="font-bold">{(crit.maxScore * (lvl.pct / 100)).toFixed(2)} pts</div>
                              <div className={`text-[11px] mt-0.5 ${active ? 'text-indigo-100' : 'text-slate-500'}`}>{crit.descriptions?.[lvl.id] || ''}</div>
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <textarea
              rows={2}
              value={evalFeedback}
              onChange={e => setEvalFeedback(e.target.value)}
              placeholder={t.rubrics.feedback}
              className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
            />

            <div className="flex justify-end gap-2">
              <button
                onClick={() => {
                  const sc = evaluatingRubric.criteria.reduce((sum, c) => {
                    const lvl = evaluatingRubric.levels.find(l => l.id === evalSelections[c.id]);
                    return sum + (lvl ? c.maxScore * (lvl.pct / 100) : 0);
                  }, 0);
                  const mx = evaluatingRubric.criteria.reduce((s, c) => s + Number(c.maxScore), 0);
                  exportRubricToPdf(evaluatingRubric, { studentName: evalStudentName || 'Student', score: sc, max: mx, feedback: evalFeedback });
                }}
                className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold"
              >
                {t.rubrics.exportPdf}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   17. ANALYTICS VIEW (DETERMINISTIC STATISTICAL ENGINE)
============================================================================ */
function AnalyticsView({ t, groups, students, exams, examGrades, rubricsMap, settings }) {
  const [groupFilter, setGroupFilter] = useState('all');
  const [examFilter, setExamFilter] = useState('all');
  const [isSampleStd, setIsSampleStd] = useState(true);

  const filteredExams = useMemo(() => {
    return exams.filter(e => !e.archived && (groupFilter === 'all' || e.groupId === groupFilter) && (examFilter === 'all' || e.id === examFilter));
  }, [exams, groupFilter, examFilter]);

  const { scores, passingThreshold, sectionStats, absentCount, pendingCount } = useMemo(() => {
    const vals = [];
    let abs = 0;
    let pend = 0;
    const secMap = {};
    let passThresh = settings.defaultPassGrade || 6;

    for (const ex of filteredExams) {
      passThresh = Number(ex.passingGrade) || passThresh;
      const grpStudents = students.filter(s => s.groupId === ex.groupId && s.active);
      for (const stu of grpStudents) {
        const gRec = examGrades[`${ex.id}_${stu.id}`];
        if (!gRec || gRec.status === 'pending' || gRec.status === 'draft') {
          pend++;
          continue;
        }
        if (gRec.status === 'absent') {
          abs++;
          continue;
        }
        const calc = calculateExamGrade(ex, gRec, rubricsMap);
        if (calc.finalGrade !== null) {
          vals.push(calc.finalGrade);
        }
        for (const sec of ex.sections || []) {
          const sRes = calc.sectionScores[sec.id];
          if (sRes && sRes.score !== null && sRes.maxScore > 0) {
            if (!secMap[sec.name]) secMap[sec.name] = [];
            secMap[sec.name].push((sRes.score / sRes.maxScore) * 100);
          }
        }
      }
    }

    const secList = Object.entries(secMap)
      .map(([name, arr]) => ({
        name,
        pct: Math.round((arr.reduce((a, b) => a + b, 0) / arr.length) * 10) / 10,
      }))
      .sort((a, b) => b.pct - a.pct);

    return { scores: vals, passingThreshold: passThresh, sectionStats: secList, absentCount: abs, pendingCount: pend };
  }, [filteredExams, students, examGrades, rubricsMap, settings]);

  const stats = useMemo(() => computeStatistics(scores, passingThreshold, isSampleStd), [scores, passingThreshold, isSampleStd]);
  const dec = settings.defaultDecimals ?? 2;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t.analytics.title}</h1>
          <p className="text-sm text-slate-500 mt-0.5">{t.analytics.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={groupFilter}
            onChange={e => { setGroupFilter(e.target.value); setExamFilter('all'); }}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
          >
            <option value="all">{t.common.all} Groups</option>
            {groups.filter(g => !g.archived).map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
          </select>

          <select
            value={examFilter}
            onChange={e => setExamFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
          >
            <option value="all">{t.common.all} Exams</option>
            {exams.filter(e => !e.archived && (groupFilter === 'all' || e.groupId === groupFilter)).map(ex => (
              <option key={ex.id} value={ex.id}>{ex.name}</option>
            ))}
          </select>

          <button
            onClick={() => setIsSampleStd(!isSampleStd)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-indigo-600"
          >
            σ: {isSampleStd ? t.analytics.sampleMode : t.analytics.populationMode}
          </button>
        </div>
      </div>

      {stats.count === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center">
          <BarChart3 className="w-8 h-8 text-indigo-500 mx-auto mb-3" />
          <p className="text-sm text-slate-500">{t.analytics.insufficientData}</p>
        </div>
      ) : (
        <>
          {/* Statistical Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
            <StatBox label={t.analytics.mean} value={formatGrade(stats.mean, dec, settings.roundingRule)} />
            <StatBox label={t.analytics.median} value={formatGrade(stats.median, dec, settings.roundingRule)} />
            <StatBox label={t.analytics.mode} value={stats.mode || '—'} />
            <StatBox label={t.analytics.stdDev} value={formatGrade(stats.stdDev, dec, settings.roundingRule)} />
            <StatBox label={t.analytics.variance} value={formatGrade(stats.variance, dec, settings.roundingRule)} />
            <StatBox label={t.analytics.highest} value={formatGrade(stats.highest, dec, settings.roundingRule)} />
            <StatBox label={t.analytics.lowest} value={formatGrade(stats.lowest, dec, settings.roundingRule)} />
            <StatBox label={t.analytics.range} value={formatGrade(stats.range, dec, settings.roundingRule)} />
            <StatBox label={t.analytics.passRate} value={`${stats.passRate.toFixed(1)}% (${stats.passCount})`} accent="emerald" />
            <StatBox label={t.analytics.failRate} value={`${stats.failRate.toFixed(1)}% (${stats.failCount})`} accent="rose" />
          </div>

          {/* Skill Highlights & Section Chart */}
          {sectionStats.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
                <h3 className="font-bold text-sm mb-4">{t.analytics.sectionBreakdown}</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={sectionStats}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                      <Tooltip formatter={(v) => `${v}%`} />
                      <Bar dataKey="pct" fill="#4F46E5" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="space-y-4">
                <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-2xl p-5">
                  <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 uppercase">
                    {t.analytics.highestSkill}
                  </div>
                  <div className="text-xl font-bold text-emerald-900 dark:text-emerald-100 mt-1">
                    {sectionStats[0].name} — {sectionStats[0].pct}%
                  </div>
                </div>

                <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-2xl p-5">
                  <div className="text-xs font-semibold text-amber-700 dark:text-amber-300 uppercase">
                    {t.analytics.lowestSkill}
                  </div>
                  <div className="text-xl font-bold text-amber-900 dark:text-amber-100 mt-1">
                    {sectionStats[sectionStats.length - 1].name} — {sectionStats[sectionStats.length - 1].pct}%
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 text-xs space-y-1.5">
                  <div className="flex justify-between"><span className="text-slate-500">Graded records:</span><span className="font-bold">{stats.count}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">Pending records:</span><span className="font-bold">{pendingCount}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">Absent records:</span><span className="font-bold">{absentCount}</span></div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function StatBox({ label, value, accent }) {
  const color = accent === 'emerald' ? 'text-emerald-600 dark:text-emerald-400' : accent === 'rose' ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-white';
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-2xs">
      <div className="text-xs text-slate-500 truncate">{label}</div>
      <div className={`text-lg font-bold mt-1 ${color}`}>{value}</div>
    </div>
  );
}

/* ============================================================================
   18. STUDENT PROFILE VIEW (INDIVIDUAL ACADEMIC RECORD & PDF REPORT)
============================================================================ */
function StudentProfileView({
  t, studentId, students, groups, exams, activities, examGrades, activityGrades, rubricsMap, settings, onUpdateStudent, onBack, showToast
}) {
  const student = students.find(s => s.id === studentId) || students[0];
  if (!student) {
    return (
      <div className="p-8 text-center">
        <p className="text-sm text-slate-500 mb-4">Student not found.</p>
        <button onClick={onBack} className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs">Back</button>
      </div>
    );
  }

  const group = groups.find(g => g.id === student.groupId);
  const groupExams = exams.filter(e => e.groupId === student.groupId && !e.archived);
  const weightedCourse = group
    ? calculateWeightedCourseGrade({ studentId: student.id, group, exams, activities, examGrades, activityGrades, rubricsMap, settings })
    : { finalGrade: null, passing: null };

  const exportStudentPdf = async () => {
    const rows = groupExams.map(ex => {
      const rec = examGrades[`${ex.id}_${student.id}`];
      const calc = calculateExamGrade(ex, rec, rubricsMap);
      const secSummary = (ex.sections || [])
        .map(s => {
          const sr = calc.sectionScores[s.id];
          return `${s.name}: ${sr && sr.score !== null ? formatGrade(sr.score, ex.decimals ?? 2) : '—'}/${s.maxScore}`;
        })
        .join(' | ');
      return [
        ex.name,
        ex.date,
        secSummary,
        calc.finalGrade !== null ? `${formatGrade(calc.finalGrade, ex.decimals ?? 2)} / ${ex.maxGrade}` : (rec?.status || 'Pending'),
      ];
    });

    const JsPdfCtor = await getJsPdfEngine();
    if (JsPdfCtor) {
      const docPdf = new JsPdfCtor();
      docPdf.setFontSize(18);
      docPdf.setTextColor(79, 70, 229);
      docPdf.text('GradeLab — Individual Student Report', 14, 20);

      docPdf.setFontSize(10);
      docPdf.setTextColor(60);
      docPdf.text(`Institution: ${settings.schoolName || '—'} | Teacher: ${settings.teacherName || 'Educator'}`, 14, 28);
      docPdf.text(`Student: ${student.fullName} (List #${student.listNumber}) | ID: ${student.studentCode || 'N/A'}`, 14, 34);
      docPdf.text(`Group: ${group?.name || '—'} | Period: ${group?.period || '—'}`, 14, 40);
      if (weightedCourse.finalGrade !== null) {
        docPdf.text(`Current Weighted Average: ${formatGrade(weightedCourse.finalGrade, settings.defaultDecimals, settings.roundingRule)} / 10`, 14, 46);
      }

      if (typeof docPdf.autoTable === 'function') {
        docPdf.autoTable({
          startY: 52,
          head: [['Exam', 'Date', 'Section Breakdown', 'Final Grade']],
          body: rows,
          styles: { fontSize: 8.5, cellPadding: 3 },
          headStyles: { fillColor: [79, 70, 229] },
        });
      }

      docPdf.save(`${student.fullName.replace(/\s+/g, '_')}_Report.pdf`);
      showToast('Individual student PDF downloaded.');
      return;
    }

    openPrintableReportWindow({
      title: 'GradeLab — Individual Student Report',
      subtitleLines: [
        `Institution: ${settings.schoolName || '—'} | Teacher: ${settings.teacherName || 'Educator'}`,
        `Student: ${student.fullName} (List #${student.listNumber}) | ID: ${student.studentCode || 'N/A'}`,
        `Group: ${group?.name || '—'} | Period: ${group?.period || '—'}`,
      ],
      headers: ['Exam', 'Date', 'Section Breakdown', 'Final Grade'],
      rows,
      footerNote: 'Generated by GradeLab',
    });
    showToast('Print-ready Student Report opened.');
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button onClick={onBack} className="text-xs font-semibold text-indigo-600 flex items-center gap-1 hover:underline">
          <ChevronLeft className="w-4 h-4" />
          Back to Roster
        </button>
        <button
          onClick={exportStudentPdf}
          className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold flex items-center gap-1.5"
        >
          <Download className="w-3.5 h-3.5" />
          {t.reports.studentReport} (PDF)
        </button>
      </div>

      {/* Student Header Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="px-2.5 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-xs font-bold">
              #{student.listNumber}
            </span>
            <h1 className="text-xl font-bold">{student.fullName}</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {group?.name} • ID: {student.studentCode || 'Not assigned'}
          </p>
        </div>

        <div className="text-right">
          <div className="text-xs text-slate-400">Current Course Average</div>
          <div className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400">
            {weightedCourse.finalGrade !== null
              ? formatGrade(weightedCourse.finalGrade, settings.defaultDecimals, settings.roundingRule)
              : '—'}
          </div>
        </div>
      </div>

      {/* Exam Breakdown Cards */}
      <div className="space-y-4">
        <h2 className="font-bold text-base">Exam Assessment History</h2>
        {groupExams.map(ex => {
          const rec = examGrades[`${ex.id}_${student.id}`];
          const calc = calculateExamGrade(ex, rec, rubricsMap);
          return (
            <div key={ex.id} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-sm">{ex.name}</h3>
                  <p className="text-xs text-slate-400">{ex.date}</p>
                </div>
                <div className="text-lg font-extrabold text-indigo-600">
                  {calc.finalGrade !== null
                    ? `${formatGrade(calc.finalGrade, ex.decimals ?? 2, settings.roundingRule)} / ${ex.maxGrade}`
                    : (rec?.status || 'Pending')}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {(ex.sections || []).map(sec => {
                  const sRes = calc.sectionScores[sec.id];
                  return (
                    <div key={sec.id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                      <div className="text-xs text-slate-500">{sec.name}</div>
                      <div className="font-bold text-sm mt-0.5">
                        {sRes && sRes.score !== null ? formatGrade(sRes.score, ex.decimals ?? 2, settings.roundingRule) : '—'}
                        <span className="text-xs font-normal text-slate-400"> / {Number(sec.maxScore).toFixed(ex.decimals ?? 2)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Teacher Observations */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-2">
        <label className="block text-xs font-bold">Teacher Observations</label>
        <textarea
          rows={3}
          value={student.observations || ''}
          onChange={e => onUpdateStudent({ ...student, observations: e.target.value })}
          placeholder="Private academic observations..."
          className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
        />
      </div>
    </div>
  );
}

/* ============================================================================
   19. REPORTS & EXPORT VIEW (REAL XLSX, PDF & BOM-SAFE CSV DOWNLOADS)
============================================================================ */
function ReportsView({ t, groups, students, exams, activities, examGrades, activityGrades, rubricsMap, settings, showToast }) {
  const activeGroups = groups.filter(g => !g.archived);
  const [groupId, setGroupId] = useState(activeGroups[0]?.id || '');
  const [examId, setExamId] = useState('');

  useEffect(() => {
    if (activeGroups.length > 0 && !activeGroups.some(g => g.id === groupId)) {
      setGroupId(activeGroups[0].id);
    }
  }, [activeGroups, groupId]);

  const currentGroup = groups.find(g => g.id === groupId) || activeGroups[0];
  const groupExams = exams.filter(e => e.groupId === currentGroup?.id && !e.archived);
  const currentExam = exams.find(e => e.id === examId) || groupExams[0];
  const groupStudents = useMemo(() => {
    if (!currentGroup) return [];
    return students
      .filter(s => s.groupId === currentGroup.id && s.active)
      .sort((a, b) => (a.listNumber || 0) - (b.listNumber || 0));
  }, [students, currentGroup]);

  const handleExportExcel = async () => {
    if (!currentGroup) return;

    // Sheet 1: Student List
    const rosterRows = groupStudents.map(s => ({
      'List #': s.listNumber,
      'Full Name': s.fullName,
      'Student ID': s.studentCode || '',
      'Status': s.active ? 'Active' : 'Inactive',
    }));

    // Sheet 2: Exam Results & Section Scores (Numeric values!)
    const examRows = currentExam
      ? groupStudents.map(stu => {
          const rec = examGrades[`${currentExam.id}_${stu.id}`];
          const calc = calculateExamGrade(currentExam, rec, rubricsMap);
          const row = {
            'List #': stu.listNumber,
            'Student': stu.fullName,
          };
          (currentExam.sections || []).forEach(sec => {
            const sr = calc.sectionScores[sec.id];
            row[`${sec.name} (/${sec.maxScore})`] = sr && sr.score !== null
              ? Number(applyRounding(sr.score, currentExam.decimals ?? 2, settings.roundingRule))
              : (rec?.status === 'absent' ? 'ABSENT' : 'PENDING');
          });
          row[`Final Grade (/${currentExam.maxGrade})`] = calc.finalGrade !== null
            ? Number(applyRounding(calc.finalGrade, currentExam.decimals ?? 2, settings.roundingRule))
            : (rec?.status === 'absent' ? 'ABSENT' : 'PENDING');
          return row;
        })
      : [];

    // Sheet 3: Final Weighted Grades
    const finalRows = groupStudents.map(stu => {
      const w = calculateWeightedCourseGrade({
        studentId: stu.id, group: currentGroup, exams, activities, examGrades, activityGrades, rubricsMap, settings
      });
      return {
        'List #': stu.listNumber,
        'Student': stu.fullName,
        'Weighted Final': w.finalGrade !== null ? Number(applyRounding(w.finalGrade, settings.defaultDecimals, settings.roundingRule)) : 'PENDING',
        'Completion %': Math.round(w.completionPct),
        'Status': w.passing === null ? 'Pending' : w.passing ? 'Pass' : 'Fail',
      };
    });

    const xlsxLib = await getXlsxEngine();
    if (xlsxLib) {
      const wb = xlsxLib.utils.book_new();
      xlsxLib.utils.book_append_sheet(wb, xlsxLib.utils.json_to_sheet(rosterRows), 'Student List');
      if (examRows.length > 0) {
        xlsxLib.utils.book_append_sheet(wb, xlsxLib.utils.json_to_sheet(examRows), 'Exam Results');
      }
      xlsxLib.utils.book_append_sheet(wb, xlsxLib.utils.json_to_sheet(finalRows), 'Final Grades');
      xlsxLib.writeFile(wb, `GradeLab_${currentGroup.name.replace(/\s+/g, '_')}.xlsx`);
      showToast('Excel workbook (.xlsx) downloaded.');
      return;
    }

    const sheets = [{ name: 'Student List', rows: rosterRows }];
    if (examRows.length > 0) sheets.push({ name: 'Exam Results', rows: examRows });
    sheets.push({ name: 'Final Grades', rows: finalRows });
    downloadNativeExcelWorkbook(sheets, `GradeLab_${currentGroup.name.replace(/\s+/g, '_')}.xlsx`);
    showToast('Multi-sheet Excel workbook downloaded.');
  };

  const handleExportPdf = async () => {
    if (!currentGroup) return;

    const headers = ['#', 'Student Name'];
    if (currentExam) {
      (currentExam.sections || []).forEach(s => headers.push(`${s.name} (/${s.maxScore})`));
      headers.push(`Exam (/${currentExam.maxGrade})`);
    }
    headers.push('Course Avg');

    const body = groupStudents.map(stu => {
      const row = [stu.listNumber, stu.fullName];
      if (currentExam) {
        const rec = examGrades[`${currentExam.id}_${stu.id}`];
        const calc = calculateExamGrade(currentExam, rec, rubricsMap);
        (currentExam.sections || []).forEach(s => {
          const sr = calc.sectionScores[s.id];
          row.push(sr && sr.score !== null ? formatGrade(sr.score, currentExam.decimals ?? 2, settings.roundingRule) : '—');
        });
        row.push(
          calc.finalGrade !== null
            ? formatGrade(calc.finalGrade, currentExam.decimals ?? 2, settings.roundingRule)
            : (rec?.status || 'Pending')
        );
      }
      const w = calculateWeightedCourseGrade({
        studentId: stu.id, group: currentGroup, exams, activities, examGrades, activityGrades, rubricsMap, settings
      });
      row.push(w.finalGrade !== null ? formatGrade(w.finalGrade, settings.defaultDecimals, settings.roundingRule) : '—');
      return row;
    });

    const JsPdfCtor = await getJsPdfEngine();
    if (JsPdfCtor) {
      const docPdf = new JsPdfCtor();
      docPdf.setFontSize(16);
      docPdf.setTextColor(79, 70, 229);
      docPdf.text(`GradeLab — ${currentGroup.name}`, 14, 18);

      docPdf.setFontSize(9.5);
      docPdf.setTextColor(90);
      docPdf.text(
        `Institution: ${settings.schoolName || '—'} | Educator: ${settings.teacherName || 'Educator'} | Period: ${currentGroup.period}`,
        14,
        25
      );
      if (currentExam) {
        docPdf.text(`Assessment: ${currentExam.name} (${currentExam.date})`, 14, 31);
      }

      if (typeof docPdf.autoTable === 'function') {
        docPdf.autoTable({
          startY: 36,
          head: [headers],
          body,
          styles: { fontSize: 8, cellPadding: 2.5 },
          headStyles: { fillColor: [79, 70, 229] },
          didDrawPage: (data) => {
            const pageCount = docPdf.internal.getNumberOfPages();
            docPdf.setFontSize(8);
            docPdf.setTextColor(150);
            docPdf.text(`Page ${data.pageNumber} of ${pageCount} — Generated by GradeLab`, 14, docPdf.internal.pageSize.height - 10);
          },
        });
      }

      docPdf.save(`GradeLab_${currentGroup.name.replace(/\s+/g, '_')}_Report.pdf`);
      showToast('Print-ready PDF report downloaded.');
      return;
    }

    openPrintableReportWindow({
      title: `GradeLab — ${currentGroup.name}`,
      subtitleLines: [
        `Institution: ${settings.schoolName || '—'} | Educator: ${settings.teacherName || 'Educator'} | Period: ${currentGroup.period}`,
        ...(currentExam ? [`Assessment: ${currentExam.name} (${currentExam.date})`] : []),
      ],
      headers,
      rows: body,
      footerNote: 'Generated by GradeLab',
    });
    showToast('Print-ready PDF report window opened.');
  };

  const handleExportCsv = () => {
    if (!currentGroup) return;
    const headers = ['List #', 'Full Name', 'Student ID', 'Exam Grade', 'Course Weighted Final'];
    const lines = [headers.join(',')];

    groupStudents.forEach(stu => {
      const exCalc = currentExam ? calculateExamGrade(currentExam, examGrades[`${currentExam.id}_${stu.id}`], rubricsMap) : null;
      const w = calculateWeightedCourseGrade({
        studentId: stu.id, group: currentGroup, exams, activities, examGrades, activityGrades, rubricsMap, settings
      });
      const row = [
        stu.listNumber,
        `"${sanitizeCsvCell(stu.fullName).replace(/"/g, '""')}"`,
        `"${sanitizeCsvCell(stu.studentCode || '').replace(/"/g, '""')}"`,
        exCalc && exCalc.finalGrade !== null ? formatGrade(exCalc.finalGrade, currentExam.decimals ?? 2, settings.roundingRule) : 'Pending',
        w.finalGrade !== null ? formatGrade(w.finalGrade, settings.defaultDecimals, settings.roundingRule) : 'Pending',
      ];
      lines.push(row.join(','));
    });

    // UTF-8 BOM (\uFEFF) preserves Spanish accents and ñ in Microsoft Excel
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `GradeLab_${currentGroup.name.replace(/\s+/g, '_')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('CSV file downloaded with UTF-8 BOM.');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{t.reports.title}</h1>
        <p className="text-sm text-slate-500 mt-0.5">{t.reports.subtitle}</p>
      </div>

      {/* Group & Exam Scope Selector */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 flex flex-wrap items-center gap-3">
        <select
          value={currentGroup?.id || ''}
          onChange={e => { setGroupId(e.target.value); setExamId(''); }}
          className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold"
        >
          {activeGroups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
        </select>

        <select
          value={currentExam?.id || ''}
          onChange={e => setExamId(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold"
        >
          {groupExams.map(ex => <option key={ex.id} value={ex.id}>{ex.name}</option>)}
        </select>
      </div>

      {/* Three Real Export Format Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between gap-5">
          <div>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 flex items-center justify-center mb-3">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base">{t.reports.excelSection}</h3>
            <p className="text-xs text-slate-500 mt-1.5">{t.reports.excelDesc}</p>
          </div>
          <button
            onClick={handleExportExcel}
            disabled={!currentGroup}
            className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            {t.reports.downloadExcel}
          </button>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between gap-5">
          <div>
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 flex items-center justify-center mb-3">
              <FileText className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base">{t.reports.pdfSection}</h3>
            <p className="text-xs text-slate-500 mt-1.5">{t.reports.pdfDesc}</p>
          </div>
          <button
            onClick={handleExportPdf}
            disabled={!currentGroup}
            className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            {t.reports.downloadPdf}
          </button>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between gap-5">
          <div>
            <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950 text-sky-600 flex items-center justify-center mb-3">
              <Table2 className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base">{t.reports.csvSection}</h3>
            <p className="text-xs text-slate-500 mt-1.5">{t.reports.csvDesc}</p>
          </div>
          <button
            onClick={handleExportCsv}
            disabled={!currentGroup}
            className="w-full py-2.5 px-4 rounded-xl bg-slate-900 dark:bg-slate-700 hover:opacity-90 text-white text-xs font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            {t.reports.downloadCsv}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   20. DATA MANAGEMENT, JSON BACKUPS & PRIVACY VIEW
============================================================================ */
function DataManagementView({ t, dataState, onRestoreData, onDeleteAllData, showToast }) {
  const [restorePreview, setRestorePreview] = useState(null);
  const [restoreMode, setRestoreMode] = useState('merge');
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  const handleDownloadBackup = () => {
    const payload = {
      app: 'GradeLab',
      schemaVersion: '1.0.0',
      exportedAt: new Date().toISOString(),
      data: dataState,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `GradeLab_Backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Versioned JSON backup downloaded.');
  };

  const handleBackupFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const parsed = JSON.parse(evt.target.result);
        if (parsed.app !== 'GradeLab' || !parsed.data) {
          throw new Error('Invalid GradeLab backup file structure.');
        }
        setRestorePreview(parsed);
      } catch (err) {
        showToast(err.message, 'error');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{t.data.title}</h1>
        <p className="text-sm text-slate-500 mt-0.5">{t.data.subtitle}</p>
      </div>

      {/* Backup & Restore Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <h3 className="font-bold text-base">{t.data.createBackup}</h3>
          <p className="text-xs text-slate-500">
            Includes {dataState.groups.length} groups, {dataState.students.length} students, {dataState.exams.length} exams, and all recorded grades. No passwords or tokens are included.
          </p>
          <button
            onClick={handleDownloadBackup}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            {t.data.downloadBackup}
          </button>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <h3 className="font-bold text-base">{t.data.restoreBackup}</h3>
          <p className="text-xs text-slate-500">
            Upload a previously exported GradeLab JSON backup file to merge or restore your workspace.
          </p>
          <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold cursor-pointer hover:border-indigo-500">
            <Upload className="w-4 h-4 text-indigo-600" />
            Select JSON Backup
            <input type="file" accept=".json" onChange={handleBackupFileSelect} className="hidden" />
          </label>
        </div>
      </div>

      {/* Restore Preview Box */}
      {restorePreview && (
        <div className="bg-indigo-50/70 dark:bg-indigo-950/40 rounded-2xl border border-indigo-200 dark:border-indigo-800 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-sm">Backup Summary ({restorePreview.exportedAt.slice(0, 10)})</h4>
            <button onClick={() => setRestorePreview(null)}><X className="w-4 h-4" /></button>
          </div>
          <div className="text-xs text-slate-700 dark:text-slate-300">
            Contains: <strong>{restorePreview.data.groups?.length || 0}</strong> groups,{' '}
            <strong>{restorePreview.data.students?.length || 0}</strong> students,{' '}
            <strong>{restorePreview.data.exams?.length || 0}</strong> exams.
          </div>
          <div className="flex flex-wrap gap-3 text-xs">
            <label className="flex items-center gap-1.5 font-medium">
              <input type="radio" checked={restoreMode === 'merge'} onChange={() => setRestoreMode('merge')} />
              {t.data.mergeMode}
            </label>
            <label className="flex items-center gap-1.5 font-medium text-rose-600">
              <input type="radio" checked={restoreMode === 'replace'} onChange={() => setRestoreMode('replace')} />
              {t.data.replaceMode}
            </label>
          </div>
          <button
            onClick={() => {
              onRestoreData(restorePreview.data, restoreMode);
              setRestorePreview(null);
            }}
            className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold"
          >
            {t.common.confirm} Restore
          </button>
        </div>
      )}

      {/* Privacy & Security Architecture */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-3">
        <div className="flex items-center gap-2 text-emerald-600 font-bold text-base">
          <Shield className="w-5 h-5" />
          <h3>{t.data.privacyTitle}</h3>
        </div>
        <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300 list-disc pl-5">
          {t.data.privacyPoints.map((pt, idx) => <li key={idx}>{pt}</li>)}
        </ul>
      </div>

      {/* Danger Zone: Delete All Academic Data */}
      <div className="bg-rose-50/50 dark:bg-rose-950/20 rounded-2xl border border-rose-200 dark:border-rose-900/60 p-6 space-y-3">
        <h3 className="font-bold text-sm text-rose-700 dark:text-rose-400">{t.data.deleteAll}</h3>
        <p className="text-xs text-slate-600 dark:text-slate-400">{t.data.deleteAllConfirm}</p>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={deleteConfirmText}
            onChange={e => setDeleteConfirmText(e.target.value)}
            placeholder="DELETE"
            className="px-3 py-2 rounded-xl border border-rose-300 dark:border-rose-800 bg-white dark:bg-slate-900 text-xs w-40"
          />
          <button
            disabled={deleteConfirmText !== 'DELETE'}
            onClick={() => {
              onDeleteAllData();
              setDeleteConfirmText('');
            }}
            className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold disabled:opacity-40"
          >
            {t.data.deleteAll}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   21. SETTINGS & CLOUD STATUS VIEW
============================================================================ */
function SettingsView({ t, settings, onSaveSettings, fbServices, showToast }) {
  const [form, setForm] = useState(settings);
  const [newPeriod, setNewPeriod] = useState('');

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSave = (e) => {
    e.preventDefault();
    onSaveSettings(form);
    showToast('Workspace preferences saved.');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{t.settings.title}</h1>
        <p className="text-sm text-slate-500 mt-0.5">{t.settings.subtitle}</p>
      </div>

      <form onSubmit={handleSave} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium mb-1">{t.settings.teacherName}</label>
            <input
              type="text"
              value={form.teacherName || ''}
              onChange={e => setForm({ ...form, teacherName: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">{t.settings.schoolName}</label>
            <input
              type="text"
              value={form.schoolName || ''}
              onChange={e => setForm({ ...form, schoolName: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">{t.settings.language}</label>
            <select
              value={form.language || 'en'}
              onChange={e => setForm({ ...form, language: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            >
              <option value="en">English (Default)</option>
              <option value="es">Español</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">{t.settings.theme}</label>
            <select
              value={form.theme || 'light'}
              onChange={e => setForm({ ...form, theme: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            >
              <option value="light">{t.settings.light}</option>
              <option value="dark">{t.settings.dark}</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">{t.settings.defaultMaxGrade}</label>
            <input
              type="number"
              value={form.defaultMaxGrade ?? 10}
              onChange={e => setForm({ ...form, defaultMaxGrade: Number(e.target.value) })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">{t.settings.defaultPassGrade}</label>
            <input
              type="number"
              step="0.5"
              value={form.defaultPassGrade ?? 6}
              onChange={e => setForm({ ...form, defaultPassGrade: Number(e.target.value) })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">{t.settings.defaultDecimals}</label>
            <select
              value={form.defaultDecimals ?? 2}
              onChange={e => setForm({ ...form, defaultDecimals: Number(e.target.value) })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            >
              <option value={0}>0</option>
              <option value={1}>1</option>
              <option value={2}>2</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">{t.settings.roundingRule}</label>
            <select
              value={form.roundingRule || 'standard'}
              onChange={e => setForm({ ...form, roundingRule: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            >
              <option value="standard">{t.settings.roundStandard}</option>
              <option value="floor">{t.settings.roundFloor}</option>
              <option value="ceil">{t.settings.roundCeil}</option>
            </select>
          </div>
        </div>

        {/* Academic Periods Manager */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
          <label className="block text-xs font-bold">{t.settings.periodsTitle}</label>
          <div className="flex flex-wrap gap-2">
            {(form.periods || []).map(p => (
              <span key={p} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-medium">
                {p}
                <button
                  type="button"
                  onClick={() => setForm({ ...form, periods: form.periods.filter(x => x !== p) })}
                  className="text-slate-400 hover:text-rose-600"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2 max-w-xs">
            <input
              type="text"
              value={newPeriod}
              onChange={e => setNewPeriod(e.target.value)}
              placeholder="e.g., 2027-B"
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs flex-1"
            />
            <button
              type="button"
              onClick={() => {
                if (!newPeriod.trim()) return;
                setForm({ ...form, periods: [...(form.periods || []), newPeriod.trim()] });
                setNewPeriod('');
              }}
              className="px-3 py-1.5 rounded-xl bg-slate-800 text-white text-xs font-semibold"
            >
              Add
            </button>
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold shadow-sm">
            {t.settings.saveSettings}
          </button>
        </div>
      </form>

      {/* Read-Only Cloud Synchronization Status Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-base">{t.settings.firebaseConfigTitle}</h3>
          <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
            fbServices.auth ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-rose-50 text-rose-700'
          }`}>
            {fbServices.auth ? `Connected (${FIREBASE_CONFIG.projectId})` : 'Initialization Error'}
          </span>
        </div>
        <p className="text-xs text-slate-500">{t.settings.firebaseConfigDesc}</p>
        {fbServices.error && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300 font-mono">
            [{fbServices.errorCode}] {fbServices.error}
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
   22. DETERMINISTIC MATH, PARSER, EXPORT & DEMO HELPERS
============================================================================ */
function generateId(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function applyRounding(value, decimals = 2, rule = 'standard') {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '0';
  const factor = Math.pow(10, decimals);
  const num = Number(value);
  let rounded;
  if (rule === 'floor') {
    rounded = Math.floor(num * factor + 1e-9) / factor;
  } else if (rule === 'ceil') {
    rounded = Math.ceil(num * factor - 1e-9) / factor;
  } else {
    rounded = Math.round((num + Number.EPSILON) * factor) / factor;
  }
  return rounded.toFixed(decimals);
}

function formatGrade(value, decimals = 2, rule = 'standard') {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '—';
  return applyRounding(value, decimals, rule);
}

function calculateExamGrade(exam, gradeRecord, rubricsMap = {}) {
  if (!exam) return { finalGrade: null, sectionScores: {}, isComplete: false, status: 'pending' };
  const status = gradeRecord?.status || 'pending';
  if (status === 'absent' || status === 'excused') {
    return { finalGrade: null, sectionScores: {}, isComplete: true, status };
  }

  const sections = exam.sections || [];
  const rawSections = gradeRecord?.sections || {};
  const sectionScores = {};
  let totalPoints = 0;
  let hasAnyScore = false;
  let allComplete = sections.length > 0;

  for (const sec of sections) {
    const maxScore = Number(sec.maxScore) || 0;
    const hasSubs = Array.isArray(sec.subsections) && sec.subsections.length > 0;

    if (hasSubs) {
      let subSum = 0;
      let subHasAny = false;
      let subAllComplete = true;
      const subValues = rawSections[sec.id] || {};

      for (const sub of sec.subsections) {
        const rawVal = subValues[sub.id];
        if (rawVal === '' || rawVal === undefined || rawVal === null) {
          subAllComplete = false;
          continue;
        }
        const num = Number(rawVal);
        if (Number.isNaN(num)) {
          subAllComplete = false;
          continue;
        }
        subHasAny = true;
        if (sub.type === 'correct_answers') {
          const totalQ = Number(sub.totalQuestions) || 1;
          subSum += (num / totalQ) * (Number(sub.maxScore) || 0);
        } else {
          subSum += num;
        }
      }

      if (subHasAny) {
        sectionScores[sec.id] = { score: subSum, maxScore };
        totalPoints += subSum;
        hasAnyScore = true;
      } else {
        sectionScores[sec.id] = { score: null, maxScore };
      }
      if (!subAllComplete) allComplete = false;
    } else {
      const rawVal = rawSections[sec.id];
      if (rawVal === '' || rawVal === undefined || rawVal === null) {
        sectionScores[sec.id] = { score: null, maxScore };
        allComplete = false;
        continue;
      }

      if (sec.type === 'correct_answers') {
        const num = Number(rawVal);
        if (Number.isNaN(num)) {
          sectionScores[sec.id] = { score: null, maxScore };
          allComplete = false;
          continue;
        }
        const totalQ = Number(sec.totalQuestions) || 1;
        const pts = (num / totalQ) * maxScore;
        sectionScores[sec.id] = { score: pts, maxScore };
        totalPoints += pts;
        hasAnyScore = true;
      } else if (sec.type === 'rubric') {
        const rubricObj = rubricsMap[sec.rubricId];
        const rubricMax =
          (typeof rawVal === 'object' && rawVal?.rubricMax) ||
          (rubricObj ? rubricObj.criteria.reduce((a, c) => a + (Number(c.maxScore) || 0), 0) : maxScore) ||
          maxScore;
        const valNum = typeof rawVal === 'object' ? Number(rawVal?.value) : Number(rawVal);
        if (Number.isNaN(valNum)) {
          sectionScores[sec.id] = { score: null, maxScore };
          allComplete = false;
          continue;
        }
        const scaled = rubricMax > 0 ? (valNum / rubricMax) * maxScore : 0;
        sectionScores[sec.id] = { score: scaled, maxScore };
        totalPoints += scaled;
        hasAnyScore = true;
      } else {
        const num = Number(rawVal);
        if (Number.isNaN(num)) {
          sectionScores[sec.id] = { score: null, maxScore };
          allComplete = false;
          continue;
        }
        sectionScores[sec.id] = { score: num, maxScore };
        totalPoints += num;
        hasAnyScore = true;
      }
    }
  }

  return {
    finalGrade: hasAnyScore ? totalPoints : null,
    sectionScores,
    isComplete: allComplete,
    status: allComplete ? 'graded' : hasAnyScore ? 'draft' : 'pending',
  };
}

function calculateWeightedCourseGrade({ studentId, group, exams, activities, examGrades, activityGrades, rubricsMap, settings }) {
  const cfg = group?.gradingConfig || {
    maxGrade: settings?.defaultMaxGrade || 10,
    passingGrade: settings?.defaultPassGrade || 6,
    intraMode: 'equal',
    absentPolicy: 'exclude',
    missingPolicy: 'zero',
    excusedPolicy: 'exclude',
    weights: [{ category: 'Exams', weight: 100 }],
  };

  const courseMax = Number(cfg.maxGrade) || 10;
  const passingGrade = Number(cfg.passingGrade) || 6;
  const weights = cfg.weights || [];
  let weightedSum = 0;
  let evaluatedWeightTotal = 0;

  for (const w of weights) {
    const catWeight = Number(w.weight) || 0;
    if (catWeight <= 0) continue;

    const normalizedScores = [];

    if (w.category === 'Exams') {
      const grpExams = (exams || []).filter(e => e.groupId === group.id && !e.archived);
      for (const ex of grpExams) {
        const rec = examGrades?.[`${ex.id}_${studentId}`];
        const status = rec?.status || 'pending';
        if (status === 'absent') {
          if (cfg.absentPolicy === 'zero') normalizedScores.push({ norm: 0, max: Number(ex.maxGrade) || 10 });
          continue;
        }
        if (status === 'excused') {
          if (cfg.excusedPolicy === 'zero') normalizedScores.push({ norm: 0, max: Number(ex.maxGrade) || 10 });
          continue;
        }
        const calc = calculateExamGrade(ex, rec, rubricsMap);
        if (calc.finalGrade !== null) {
          const exMax = Number(ex.maxGrade) || 10;
          normalizedScores.push({ norm: (calc.finalGrade / exMax) * courseMax, max: exMax });
        }
      }
    }

    const catActs = (activities || []).filter(a => a.groupId === group.id && a.category === w.category);
    for (const act of catActs) {
      const rec = activityGrades?.[`${act.id}_${studentId}`];
      const status = rec?.status || 'pending';
      const actMax = Number(act.maxScore) || 10;
      if (status === 'absent') {
        if (cfg.absentPolicy === 'zero') normalizedScores.push({ norm: 0, max: actMax });
        continue;
      }
      if (status === 'missing') {
        if (cfg.missingPolicy === 'zero') normalizedScores.push({ norm: 0, max: actMax });
        continue;
      }
      if (status === 'excused') {
        if (cfg.excusedPolicy === 'zero') normalizedScores.push({ norm: 0, max: actMax });
        continue;
      }
      if (rec && rec.score !== '' && rec.score !== undefined && rec.score !== null && !Number.isNaN(Number(rec.score))) {
        normalizedScores.push({ norm: (Number(rec.score) / actMax) * courseMax, max: actMax });
      }
    }

    if (normalizedScores.length > 0) {
      let catAvg = 0;
      if (cfg.intraMode === 'points') {
        const totalW = normalizedScores.reduce((s, x) => s + x.max, 0);
        catAvg = totalW > 0 ? normalizedScores.reduce((s, x) => s + x.norm * x.max, 0) / totalW : 0;
      } else {
        catAvg = normalizedScores.reduce((s, x) => s + x.norm, 0) / normalizedScores.length;
      }
      weightedSum += catAvg * (catWeight / 100);
      evaluatedWeightTotal += catWeight;
    }
  }

  if (evaluatedWeightTotal === 0) {
    return { finalGrade: null, passing: null, isComplete: false, completionPct: 0 };
  }

  const finalGrade = (weightedSum / evaluatedWeightTotal) * 100;
  return {
    finalGrade,
    passing: finalGrade >= passingGrade - 1e-9,
    isComplete: evaluatedWeightTotal >= 99.9,
    completionPct: Math.min(100, evaluatedWeightTotal),
  };
}

function computeStatistics(scores, passingThreshold = 6, isSample = true) {
  const valid = (scores || []).filter(n => typeof n === 'number' && !Number.isNaN(n)).sort((a, b) => a - b);
  const count = valid.length;
  if (count === 0) {
    return { count: 0, mean: 0, median: 0, mode: null, stdDev: 0, variance: 0, range: 0, highest: 0, lowest: 0, passRate: 0, failRate: 0, passCount: 0, failCount: 0 };
  }

  const mean = valid.reduce((a, b) => a + b, 0) / count;
  const mid = Math.floor(count / 2);
  const median = count % 2 === 0 ? (valid[mid - 1] + valid[mid]) / 2 : valid[mid];

  const freq = {};
  let maxFreq = 0;
  valid.forEach(v => {
    const key = v.toFixed(2);
    freq[key] = (freq[key] || 0) + 1;
    if (freq[key] > maxFreq) maxFreq = freq[key];
  });
  const modes = maxFreq > 1 ? Object.keys(freq).filter(k => freq[k] === maxFreq) : [];
  const mode = modes.length > 0 ? modes.slice(0, 3).join(', ') : null;

  const sqDiffSum = valid.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0);
  const denom = isSample && count > 1 ? count - 1 : count;
  const variance = sqDiffSum / denom;
  const stdDev = Math.sqrt(variance);
  const highest = valid[count - 1];
  const lowest = valid[0];
  const range = highest - lowest;

  const passCount = valid.filter(v => v >= passingThreshold - 1e-9).length;
  const failCount = count - passCount;
  const passRate = (passCount / count) * 100;
  const failRate = (failCount / count) * 100;

  return { count, mean, median, mode, stdDev, variance, range, highest, lowest, passRate, failRate, passCount, failCount };
}

const HEADER_BLACKLIST = new Set([
  'student name', 'full name', 'name', 'student', 'students',
  'nombre', 'nombre completo', 'nombre del alumno', 'alumno', 'alumnos', 'lista'
]);

function parsePastedStudentList(rawText, existingStudents = []) {
  if (!rawText || !rawText.trim()) return [];
  const existingNames = new Set(existingStudents.map(s => s.fullName.trim().toLowerCase()));
  const seenInBatch = new Set();

  return rawText
    .split(/\r?\n/)
    .map(line => {
      // Remove table pipes, leading list numbers ("1.", "01)", "1 -"), bullets
      let cleaned = line
        .replace(/\|/g, ' ')
        .replace(/^\s*[-•*▪◦‣⁃]+\s*/, '')
        .replace(/^\s*\d{1,3}[\.\)\-\:]\s+/, '')
        .replace(/\t+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      return cleaned;
    })
    .filter(cleaned => {
      if (!cleaned) return false;
      if (/^[-=_*#\.]+$/.test(cleaned)) return false;
      if (HEADER_BLACKLIST.has(cleaned.toLowerCase())) return false;
      return true;
    })
    .map((fullName, idx) => {
      const lower = fullName.toLowerCase();
      const isDuplicate = existingNames.has(lower) || seenInBatch.has(lower);
      seenInBatch.add(lower);
      return {
        tempId: `paste_${idx}_${Date.now()}`,
        fullName,
        isDuplicate,
        selected: true,
      };
    });
}

function sanitizeCsvCell(val) {
  const str = String(val ?? '');
  if (/^[=+\-@]/.test(str.trim())) {
    return `'${str}`;
  }
  return str;
}

let cachedXlsx = null;
async function getXlsxEngine() {
  if (cachedXlsx) return cachedXlsx;
  if (typeof window !== 'undefined' && window.XLSX) {
    cachedXlsx = window.XLSX;
    return cachedXlsx;
  }
  try {
    await new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdn.sheetjs.com/xlsx-0.20.2/package/dist/xlsx.full.min.js';
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });
    if (window.XLSX) {
      cachedXlsx = window.XLSX;
      return cachedXlsx;
    }
  } catch {
    return null;
  }
  return null;
}

let cachedJsPdf = null;
async function getJsPdfEngine() {
  if (cachedJsPdf) return cachedJsPdf;
  if (typeof window !== 'undefined' && window.jspdf?.jsPDF) {
    cachedJsPdf = window.jspdf.jsPDF;
    return cachedJsPdf;
  }
  try {
    await new Promise((resolve, reject) => {
      const s1 = document.createElement('script');
      s1.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
      s1.onload = resolve;
      s1.onerror = reject;
      document.head.appendChild(s1);
    });
    await new Promise((resolve, reject) => {
      const s2 = document.createElement('script');
      s2.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js';
      s2.onload = resolve;
      s2.onerror = reject;
      document.head.appendChild(s2);
    });
    if (window.jspdf?.jsPDF) {
      cachedJsPdf = window.jspdf.jsPDF;
      return cachedJsPdf;
    }
  } catch {
    return null;
  }
  return null;
}

function downloadNativeExcelWorkbook(sheets, filename) {
  const esc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const worksheetsXml = sheets
    .map(sheet => {
      const rows = sheet.rows || [];
      const headers = rows.length > 0 ? Object.keys(rows[0]) : [];
      const headerRow = `<Row>${headers.map(h => `<Cell><Data ss:Type="String">${esc(h)}</Data></Cell>`).join('')}</Row>`;
      const dataRows = rows
        .map(r => {
          const cells = headers
            .map(h => {
              const val = r[h];
              const isNum = typeof val === 'number' && !Number.isNaN(val);
              return `<Cell><Data ss:Type="${isNum ? 'Number' : 'String'}">${esc(val)}</Data></Cell>`;
            })
            .join('');
          return `<Row>${cells}</Row>`;
        })
        .join('');
      return `<Worksheet ss:Name="${esc(sheet.name.slice(0, 31))}"><Table>${headerRow}${dataRows}</Table></Worksheet>`;
    })
    .join('');

  const xml = `<?xml version="1.0"?><?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
${worksheetsXml}
</Workbook>`;

  const blob = new Blob([xml], { type: 'application/vnd.ms-excel;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.xlsx') ? filename.replace(/\.xlsx$/, '.xls') : filename;
  a.click();
  URL.revokeObjectURL(url);
}

function openPrintableReportWindow({ title, subtitleLines = [], headers = [], rows = [], footerNote = '' }) {
  const win = window.open('', '_blank', 'width=960,height=720');
  if (!win) return;
  const esc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  win.document.write(`<!doctype html><html><head><title>${esc(title)}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; padding: 28px; color: #0f172a; }
    h1 { color: #4f46e5; font-size: 20px; margin: 0 0 6px; }
    p.sub { color: #475569; font-size: 12px; margin: 2px 0; }
    table { width: 100%; border-collapse: collapse; margin-top: 18px; font-size: 11px; }
    th { background: #4f46e5; color: #fff; text-align: left; padding: 8px; }
    td { border-bottom: 1px solid #e2e8f0; padding: 7px 8px; }
    tr:nth-child(even) td { background: #f8fafc; }
    footer { margin-top: 20px; font-size: 10px; color: #64748b; }
  </style></head><body>
  <h1>${esc(title)}</h1>
  ${subtitleLines.map(l => `<p class="sub">${esc(l)}</p>`).join('')}
  <table><thead><tr>${headers.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>
  <tbody>${rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>
  <footer>${esc(footerNote)}</footer>
  <script>window.onload = function() { window.print(); };</script>
  </body></html>`);
  win.document.close();
}

function createDemoDataset() {
  const grpId = 'demo_grp_a1';
  const examId = 'demo_exm_final';
  const rubId = 'demo_rub_writing';

  const demoStudents = [
    'Alex Martínez García',
    'Sophie Hernández López',
    'Lucas Rodríguez Flores',
    'Mia García Torres',
    'Daniel Ramírez Sánchez',
    'Emma González Pérez',
  ].map((fullName, idx) => ({
    id: `demo_stu_${idx + 1}`,
    groupId: grpId,
    listNumber: idx + 1,
    fullName,
    studentCode: `20260${idx + 1}`,
    active: true,
    observations: '',
  }));

  return {
    settings: { teacherName: 'Prof. Elena Navarro', schoolName: 'GradeLab Language Institute' },
    groups: [
      {
        id: grpId,
        name: 'A1 Morning — Group 101',
        level: 'A1',
        period: '2026-B',
        schedule: 'Mon / Wed 09:00 - 10:30',
        color: '#4F46E5',
        archived: false,
        gradingConfig: {
          maxGrade: 10,
          passingGrade: 6,
          intraMode: 'equal',
          absentPolicy: 'exclude',
          missingPolicy: 'zero',
          excusedPolicy: 'exclude',
          weights: [
            { category: 'Exams', weight: 50 },
            { category: 'Homework', weight: 25 },
            { category: 'Participation', weight: 25 },
          ],
        },
      },
    ],
    students: demoStudents,
    rubrics: [
      {
        id: rubId,
        name: 'A1 Short Paragraph Writing Rubric',
        category: 'Writing',
        levels: [
          { id: 'lvl_4', label: 'Excellent', pct: 100 },
          { id: 'lvl_3', label: 'Good', pct: 80 },
          { id: 'lvl_2', label: 'Satisfactory', pct: 60 },
          { id: 'lvl_1', label: 'Needs Improvement', pct: 30 },
        ],
        criteria: [
          { id: 'c1', name: 'Grammar', maxScore: 2.5, descriptions: {} },
          { id: 'c2', name: 'Vocabulary', maxScore: 2.5, descriptions: {} },
          { id: 'c3', name: 'Organization', maxScore: 2.5, descriptions: {} },
          { id: 'c4', name: 'Task Completion', maxScore: 2.5, descriptions: {} },
        ],
      },
    ],
    templates: [],
    exams: [
      {
        id: examId,
        name: 'A1 Final Exam',
        groupId: grpId,
        date: '2026-11-28',
        unit: 'Units 1–6',
        period: '2026-B',
        maxGrade: 10,
        passingGrade: 6,
        decimals: 2,
        archived: false,
        sections: [
          { id: 's_list', name: 'Listening', type: 'correct_answers', totalQuestions: 12, maxScore: 2.5, subsections: [] },
          { id: 's_vocab', name: 'Vocabulary', type: 'correct_answers', totalQuestions: 15, maxScore: 2.5, subsections: [] },
          { id: 's_gram', name: 'Grammar', type: 'correct_answers', totalQuestions: 20, maxScore: 2.5, subsections: [] },
          { id: 's_writ', name: 'Writing', type: 'manual', maxScore: 2.5, subsections: [] },
        ],
      },
    ],
    examGrades: {
      [`${examId}_demo_stu_1`]: {
        id: `${examId}_demo_stu_1`,
        examId,
        groupId: grpId,
        studentId: 'demo_stu_1',
        status: 'graded',
        sections: { s_list: 10, s_vocab: 13, s_gram: 18, s_writ: 2.0 },
      },
      [`${examId}_demo_stu_2`]: {
        id: `${examId}_demo_stu_2`,
        examId,
        groupId: grpId,
        studentId: 'demo_stu_2',
        status: 'graded',
        sections: { s_list: 12, s_vocab: 14, s_gram: 19, s_writ: 2.5 },
      },
      [`${examId}_demo_stu_3`]: {
        id: `${examId}_demo_stu_3`,
        examId,
        groupId: grpId,
        studentId: 'demo_stu_3',
        status: 'graded',
        sections: { s_list: 8, s_vocab: 12, s_gram: 15, s_writ: 2.0 },
      },
    },
    activities: [
      { id: 'demo_act_1', groupId: grpId, name: 'Workbook Unit 4', category: 'Homework', date: '2026-11-15', maxScore: 10 },
    ],
    activityGrades: {
      demo_act_1_demo_stu_1: { id: 'demo_act_1_demo_stu_1', activityId: 'demo_act_1', groupId: grpId, studentId: 'demo_stu_1', score: 9.5, status: 'graded' },
      demo_act_1_demo_stu_2: { id: 'demo_act_1_demo_stu_2', activityId: 'demo_act_1', groupId: grpId, studentId: 'demo_stu_2', score: 10, status: 'graded' },
    },
  };
}