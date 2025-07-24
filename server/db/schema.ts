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

// Table des activités par site
export const activities = pgTable('activities', {
  id: uuid('id').primaryKey().defaultRandom(),
  siteId: uuid('site_id').notNull().references(() => sites.id),
  name: text('name').notNull(), // "SFR Télévente", "Engie TLV", etc.
  subType: text('sub_type'), // "CQTE", "LEADS", "PARC" pour SFR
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

export const activitiesRelations = relations(activities, ({ one, many }) => ({
  site: one(sites, {
    fields: [activities.siteId],
    references: [sites.id],
  }),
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