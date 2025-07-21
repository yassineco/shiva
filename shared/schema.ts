import { pgTable, text, serial, integer, boolean, timestamp, decimal, jsonb, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Enum for KPI categories
export const kpiCategoryEnum = pgEnum("kpi_category", ["Finance", "Production", "RH", "Qualite", "Televente"]);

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
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  location: text("location"),
  isActive: boolean("is_active").default(true),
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
  siteId: integer("site_id").references(() => sites.id),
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
