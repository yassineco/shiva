import { pgTable, text, serial, integer, boolean, timestamp, decimal, jsonb, pgEnum, uuid } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Enum for KPI categories (extended)
export const kpiCategoryEnum = pgEnum("kpi_category", ["finance", "production", "rh", "qualite", "televente"]);

// Enum for KPI alert levels
export const alertLevelEnum = pgEnum("alert_level", ["A_Surveiller", "Alarmant", "Critique"]);

// Users table for authentication
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull().default("admin"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Sites table (Palmier, Marina, Maarif)
export const sites = pgTable("sites", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull().unique(),
  buCode: text("bu_code").notNull(),
  country: text("country").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Programs table (Service, Tech, Sales, etc.)
export const programs = pgTable("programs", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// KPI data table with categories
export const kpiData = pgTable("kpi_data", {
  id: serial("id").primaryKey(),
  siteId: uuid("site_id").references(() => sites.id),
  programId: integer("program_id").references(() => programs.id),
  date: timestamp("date").notNull(),
  category: kpiCategoryEnum("category").notNull(),
  kpiName: text("kpi_name").notNull(), // Specific KPI name (e.g., "AHT", "revenue", "turnover_rate")
  value: decimal("value", { precision: 10, scale: 4 }).notNull(), // Unified value field
  unit: text("unit"), // e.g., "seconds", "percentage", "dollars", "count"
  
  // Legacy fields for backward compatibility - will be deprecated
  aht: decimal("aht", { precision: 8, scale: 2 }), // Average Handle Time in seconds
  occupancy: decimal("occupancy", { precision: 5, scale: 2 }), // Percentage
  qaScore: decimal("qa_score", { precision: 5, scale: 2 }), // Percentage
  costPerContact: decimal("cost_per_contact", { precision: 8, scale: 2 }), // Dollars
  margin: decimal("margin", { precision: 5, scale: 2 }), // Percentage
  csat: decimal("csat", { precision: 3, scale: 2 }), // Rating out of 5
  
  createdAt: timestamp("created_at").defaultNow(),
});

// Alert rules table
export const alertRules = pgTable("alert_rules", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  kpiType: text("kpi_type").notNull(), // aht, occupancy, qa_score, etc.
  thresholdType: text("threshold_type").notNull(), // upper, lower
  thresholdValue: decimal("threshold_value", { precision: 10, scale: 2 }).notNull(),
  siteId: integer("site_id").references(() => sites.id),
  programId: integer("program_id").references(() => programs.id),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Triggered alerts table
// Table des KPIs étendus (nouveaux KPIs intégrés)
export const extendedKpis = pgTable("extended_kpis", {
  id: serial("id").primaryKey(),
  siteId: integer("site_id").references(() => sites.id),
  programId: integer("program_id").references(() => programs.id),
  date: timestamp("date").notNull(),
  category: kpiCategoryEnum("category").notNull(),
  
  // KPIs Financiers
  budget: decimal("budget", { precision: 12, scale: 2 }),
  chiffre_affaires: decimal("chiffre_affaires", { precision: 12, scale: 2 }),
  ca_budget_ratio: decimal("ca_budget_ratio", { precision: 5, scale: 2 }),
  cm_budgete_pct: decimal("cm_budgete_pct", { precision: 5, scale: 2 }),
  cm_realise_pct: decimal("cm_realise_pct", { precision: 5, scale: 2 }),
  ecart_cm: decimal("ecart_cm", { precision: 5, scale: 2 }),
  ca_heures_travaillees: decimal("ca_heures_travaillees", { precision: 8, scale: 2 }),
  opex: decimal("opex", { precision: 12, scale: 2 }),
  
  // KPIs RH
  heures_travaillees: decimal("heures_travaillees", { precision: 8, scale: 2 }),
  heures_credit_pct: decimal("heures_credit_pct", { precision: 5, scale: 2 }),
  taux_absence: decimal("taux_absence", { precision: 5, scale: 2 }),
  taux_productivite: decimal("taux_productivite", { precision: 5, scale: 2 }),
  taux_dispo: decimal("taux_dispo", { precision: 5, scale: 2 }),
  etp_agent: decimal("etp_agent", { precision: 6, scale: 2 }),
  etp_encadrement: decimal("etp_encadrement", { precision: 6, scale: 2 }),
  ratio_encadrement: decimal("ratio_encadrement", { precision: 5, scale: 2 }),
  heures_assistance: decimal("heures_assistance", { precision: 8, scale: 2 }),
  heures_support: decimal("heures_support", { precision: 8, scale: 2 }),
  heures_improduction: decimal("heures_improduction", { precision: 8, scale: 2 }),
  pct_ass_sup_imp: decimal("pct_ass_sup_imp", { precision: 5, scale: 2 }),
  etp_ass_sup: decimal("etp_ass_sup", { precision: 6, scale: 2 }),
  taux_productivite_hors_ass: decimal("taux_productivite_hors_ass", { precision: 5, scale: 2 }),
  ratio_encadrement_avec_ass: decimal("ratio_encadrement_avec_ass", { precision: 5, scale: 2 }),
  pct_encadr_cp: decimal("pct_encadr_cp", { precision: 5, scale: 2 }),
  pct_encadr_cqf: decimal("pct_encadr_cqf", { precision: 5, scale: 2 }),
  pct_encadr_cq_cqf: decimal("pct_encadr_cq_cqf", { precision: 5, scale: 2 }),
  
  // KPIs Production
  conv_surplus_dispo: decimal("conv_surplus_dispo", { precision: 5, scale: 2 }),
  dmt: decimal("dmt", { precision: 6, scale: 2 }), // Durée en minutes
  
  // KPIs Qualité
  qs: decimal("qs", { precision: 5, scale: 2 }),
  
  createdAt: timestamp("created_at").defaultNow(),
});

// KPI Glossary table pour les définitions et seuils
export const kpiGlossary = pgTable("kpi_glossary", {
  id: serial("id").primaryKey(),
  measure: text("measure").notNull(),
  description: text("description").notNull(),
  volet: text("volet").notNull(), // PRODUCTIVITE, FINANCIER, QUALITE DE PRESTATION, VALEUR DE PRESTATION
  category: kpiCategoryEnum("category").notNull(),
  
  // Seuils pour CQTE
  cqte_surveiller: decimal("cqte_surveiller", { precision: 10, scale: 2 }),
  cqte_alarmant: decimal("cqte_alarmant", { precision: 10, scale: 2 }),
  cqte_critique: decimal("cqte_critique", { precision: 10, scale: 2 }),
  
  // Seuils pour LEADS
  leads_surveiller: decimal("leads_surveiller", { precision: 10, scale: 2 }),
  leads_alarmant: decimal("leads_alarmant", { precision: 10, scale: 2 }),
  leads_critique: decimal("leads_critique", { precision: 10, scale: 2 }),
  
  // Seuils pour PARC
  parc_surveiller: decimal("parc_surveiller", { precision: 10, scale: 2 }),
  parc_alarmant: decimal("parc_alarmant", { precision: 10, scale: 2 }),
  parc_critique: decimal("parc_critique", { precision: 10, scale: 2 }),
  
  unit: text("unit"), // %, €, ratio, etc.
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const triggeredAlerts = pgTable("triggered_alerts", {
  id: serial("id").primaryKey(),
  alertRuleId: integer("alert_rule_id").references(() => alertRules.id),
  kpiDataId: integer("kpi_data_id").references(() => kpiData.id),
  alertLevel: alertLevelEnum("alert_level").notNull(),
  message: text("message").notNull(),
  isAcknowledged: boolean("is_acknowledged").default(false),
  acknowledgedBy: integer("acknowledged_by").references(() => users.id),
  acknowledgedAt: timestamp("acknowledged_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Schema validation
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
export const insertSiteSchema = createInsertSchema(sites).omit({ id: true, createdAt: true });
export const insertProgramSchema = createInsertSchema(programs).omit({ id: true, createdAt: true });
export const insertKpiDataSchema = createInsertSchema(kpiData).omit({ id: true, createdAt: true });
export const insertAlertRuleSchema = createInsertSchema(alertRules).omit({ id: true, createdAt: true });
export const insertTriggeredAlertSchema = createInsertSchema(triggeredAlerts).omit({ id: true, createdAt: true, acknowledgedAt: true });
export const insertKpiGlossarySchema = createInsertSchema(kpiGlossary).omit({ id: true, createdAt: true });
export const insertExtendedKpisSchema = createInsertSchema(extendedKpis).omit({ id: true, createdAt: true });

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Site = typeof sites.$inferSelect;
export type InsertSite = z.infer<typeof insertSiteSchema>;
export type Program = typeof programs.$inferSelect;
export type InsertProgram = z.infer<typeof insertProgramSchema>;
export type KpiData = typeof kpiData.$inferSelect;
export type InsertKpiData = z.infer<typeof insertKpiDataSchema>;
export type AlertRule = typeof alertRules.$inferSelect;
export type InsertAlertRule = z.infer<typeof insertAlertRuleSchema>;
export type TriggeredAlert = typeof triggeredAlerts.$inferSelect;
export type InsertTriggeredAlert = z.infer<typeof insertTriggeredAlertSchema>;
export type ExtendedKpis = typeof extendedKpis.$inferSelect;
export type InsertExtendedKpis = z.infer<typeof insertExtendedKpisSchema>;

// Additional types for API responses
export type KpiMetrics = {
  aht: { value: string; change: string };
  occupancy: { value: string; change: string };
  qaScore: { value: string; change: string };
  costPerContact: { value: string; change: string };
  margin: { value: string; change: string };
  csat: { value: string; change: string };
};

export type SitePerformance = {
  id: number;
  name: string;
  status: 'optimal' | 'alert' | 'warning';
  aht: string;
  occupancy: string;
  qaScore: string;
};

export type AlertWithDetails = TriggeredAlert & {
  alertRule: AlertRule;
  site?: Site;
  program?: Program;
  kpiData?: KpiData;
};

// Table générique pour l'ingestion de données via n8n
export const rawDataIngestion = pgTable("raw_data_ingestion", {
  id: serial("id").primaryKey(),
  source: text("source").notNull(), // "google_sheets", "csv", "api", etc.
  sourceId: text("source_id"), // ID du fichier Google Sheets, nom du fichier, etc.
  activityType: text("activity_type").notNull(), // "telemarketing", "service_client", "support_tech", etc.
  siteCode: text("site_code"), // Code du site (PALMIER, MARINA, etc.)
  dataDate: timestamp("data_date").notNull(), // Date des données
  rawData: jsonb("raw_data").notNull(), // Données brutes en JSON
  processedAt: timestamp("processed_at"), // Null si pas encore traité
  isProcessed: boolean("is_processed").default(false),
  processingErrors: text("processing_errors"), // Erreurs de traitement
  createdAt: timestamp("created_at").defaultNow(),
});

// Table pour mapper les colonnes des différentes activités
export const activityColumnMapping = pgTable("activity_column_mapping", {
  id: serial("id").primaryKey(),
  activityType: text("activity_type").notNull(),
  sourceColumn: text("source_column").notNull(), // Nom de colonne dans les données sources
  targetKpi: text("target_kpi").notNull(), // KPI cible dans SHIVA
  transformation: text("transformation"), // Formule de transformation si nécessaire
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertRawDataIngestionSchema = createInsertSchema(rawDataIngestion).omit({ id: true, createdAt: true });
export const insertActivityColumnMappingSchema = createInsertSchema(activityColumnMapping).omit({ id: true, createdAt: true });

export type RawDataIngestion = typeof rawDataIngestion.$inferSelect;
export type InsertRawDataIngestion = z.infer<typeof insertRawDataIngestionSchema>;
export type ActivityColumnMapping = typeof activityColumnMapping.$inferSelect;
export type InsertActivityColumnMapping = z.infer<typeof insertActivityColumnMappingSchema>;
