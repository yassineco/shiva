import { pgTable, uuid, text, timestamp, boolean, real, date } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Table des sites BPO
export const sites = pgTable('sites', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(), // "Marina", "Atlas", "Palmier", "Maarif"
  buCode: text('bu_code').notNull(), // "MAMARENGSA1", "MAATLSFRCC1", etc.
  country: text('country').notNull().default('Maroc'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Table des activités BPO avec mapping complet
export const activities = pgTable('activities', {
  id: uuid('id').primaryKey().defaultRandom(),
  jobcode: text('jobcode').notNull().unique(), // "MAPALORGCC4", "MAMARENGSA1", etc.
  label: text('label').notNull(), // Libellé complet de l'activité
  buName: text('bu_name').notNull(), // Business Unit
  site: text('site').notNull(), // ATLAS, PALMIER, MARINA, MAARIF
  sector: text('sector').notNull(), // Service client, Télévente, Technique, etc.
  activityType: text('activity_type'), // Entrant, Sortant, NULL
  billingType: text('billing_type'), // à l'Acte, à l'Heure, NULL
  isActive: boolean('is_active').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Table des enregistrements KPI
export const kpiRecords = pgTable('kpi_records', {
  id: uuid('id').primaryKey().defaultRandom(),
  date: date('date').notNull(),
  siteId: uuid('site_id').notNull().references(() => sites.id),
  activityId: uuid('activity_id').notNull().references(() => activities.id),
  domain: text('domain').notNull(), // "Finance", "RH", "Production", "Qualité"
  name: text('name').notNull(), // "Revenue", "Occupancy", "Turnover", etc.
  value: real('value').notNull(),
  unit: text('unit').notNull(), // "%", "MAD", "minutes", etc.
  isCritical: boolean('is_critical').default(false),
  source: text('source').notNull().default('mock'), // "mock", "sheet", "api"
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Table des seuils critiques
export const thresholds = pgTable('thresholds', {
  id: uuid('id').primaryKey().defaultRandom(),
  domain: text('domain').notNull(),
  name: text('name').notNull(), // KPI concerné
  criticalMin: real('critical_min'),
  criticalMax: real('critical_max'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Relations Drizzle
export const sitesRelations = relations(sites, ({ many }) => ({
  activities: many(activities),
  kpiRecords: many(kpiRecords),
}));

export const activitiesRelations = relations(activities, ({ many }) => ({
  kpiRecords: many(kpiRecords),
}));

export const kpiRecordsRelations = relations(kpiRecords, ({ one }) => ({
  site: one(sites, {
    fields: [kpiRecords.siteId],
    references: [sites.id],
  }),
  activity: one(activities, {
    fields: [kpiRecords.activityId],
    references: [activities.id],
  }),
}));

// Types TypeScript générés
export type Site = typeof sites.$inferSelect;
export type NewSite = typeof sites.$inferInsert;

export type Activity = typeof activities.$inferSelect;
export type NewActivity = typeof activities.$inferInsert;

export type KpiRecord = typeof kpiRecords.$inferSelect;
export type NewKpiRecord = typeof kpiRecords.$inferInsert;

export type Threshold = typeof thresholds.$inferSelect;
export type NewThreshold = typeof thresholds.$inferInsert;