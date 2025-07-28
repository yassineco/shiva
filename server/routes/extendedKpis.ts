// Routes API pour les KPIs étendus
import { Router } from 'express';
import { db } from '../db.js';
import { extendedKpis, sites, programs } from '@shared/schema';
import { eq, and, desc, gte, lte } from 'drizzle-orm';
import { KPI_DEFINITIONS, getKpisByCategory, KPI_CATEGORIES } from '../db/kpi-definitions.js';

const router = Router();

// GET /api/extended-kpis - Récupérer tous les KPIs étendus avec filtres
router.get('/', async (req, res) => {
  try {
    const { 
      siteId, 
      programId, 
      category, 
      startDate, 
      endDate,
      latest = 'false'
    } = req.query;

    const baseQuery = db
      .select({
        id: extendedKpis.id,
        siteId: extendedKpis.siteId,
        programId: extendedKpis.programId,
        date: extendedKpis.date,
        category: extendedKpis.category,
        // KPIs Financiers
        budget: extendedKpis.budget,
        chiffre_affaires: extendedKpis.chiffre_affaires,
        ca_budget_ratio: extendedKpis.ca_budget_ratio,
        cm_budgete_pct: extendedKpis.cm_budgete_pct,
        cm_realise_pct: extendedKpis.cm_realise_pct,
        ecart_cm: extendedKpis.ecart_cm,
        ca_heures_travaillees: extendedKpis.ca_heures_travaillees,
        opex: extendedKpis.opex,
        // KPIs RH
        heures_travaillees: extendedKpis.heures_travaillees,
        heures_credit_pct: extendedKpis.heures_credit_pct,
        taux_absence: extendedKpis.taux_absence,
        taux_productivite: extendedKpis.taux_productivite,
        taux_dispo: extendedKpis.taux_dispo,
        etp_agent: extendedKpis.etp_agent,
        etp_encadrement: extendedKpis.etp_encadrement,
        ratio_encadrement: extendedKpis.ratio_encadrement,
        heures_assistance: extendedKpis.heures_assistance,
        heures_support: extendedKpis.heures_support,
        heures_improduction: extendedKpis.heures_improduction,
        pct_ass_sup_imp: extendedKpis.pct_ass_sup_imp,
        etp_ass_sup: extendedKpis.etp_ass_sup,
        taux_productivite_hors_ass: extendedKpis.taux_productivite_hors_ass,
        ratio_encadrement_avec_ass: extendedKpis.ratio_encadrement_avec_ass,
        pct_encadr_cp: extendedKpis.pct_encadr_cp,
        pct_encadr_cqf: extendedKpis.pct_encadr_cqf,
        pct_encadr_cq_cqf: extendedKpis.pct_encadr_cq_cqf,
        // KPIs Production et Qualité
        conv_surplus_dispo: extendedKpis.conv_surplus_dispo,
        dmt: extendedKpis.dmt,
        qs: extendedKpis.qs,
        // Site et programme info
        siteName: sites.name,
        programName: programs.name
      })
      .from(extendedKpis)
      .leftJoin(sites, eq(extendedKpis.siteId, sites.id))
      .leftJoin(programs, eq(extendedKpis.programId, programs.id));

    // Appliquer les filtres
    const conditions = [];
    
    if (siteId) {
      conditions.push(eq(extendedKpis.siteId, parseInt(siteId as string)));
    }
    
    if (programId) {
      conditions.push(eq(extendedKpis.programId, parseInt(programId as string)));
    }
    
    if (category) {
      conditions.push(eq(extendedKpis.category, category as any));
    }
    
    if (startDate) {
      conditions.push(gte(extendedKpis.date, new Date(startDate as string)));
    }
    
    if (endDate) {
      conditions.push(lte(extendedKpis.date, new Date(endDate as string)));
    }

    let finalQuery = baseQuery;
    
    if (conditions.length > 0) {
      finalQuery = finalQuery.where(and(...conditions));
    }

    // Ordonner par date décroissante
    finalQuery = finalQuery.orderBy(desc(extendedKpis.date));

    // Limiter aux dernières données si demandé
    if (latest === 'true') {
      finalQuery = finalQuery.limit(100);
    }

    const results = await finalQuery;

    res.json({
      success: true,
      data: results,
      count: results.length,
      definitions: KPI_DEFINITIONS
    });

  } catch (error) {
    console.error('Error fetching extended KPIs:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch extended KPIs',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// GET /api/extended-kpis/summary - Résumé des KPIs par catégorie
router.get('/summary', async (req, res) => {
  try {
    const { siteId, days = '7' } = req.query;
    
    const daysAgo = new Date();
    daysAgo.setDate(daysAgo.getDate() - parseInt(days as string));

    let whereConditions = [gte(extendedKpis.date, daysAgo)];

    if (siteId) {
      whereConditions.push(eq(extendedKpis.siteId, parseInt(siteId as string)));
    }

    const results = await db
      .select()
      .from(extendedKpis)
      .where(and(...whereConditions));

    // Grouper par catégorie et calculer les moyennes
    const summary = {
      finance: calculateCategoryAverages(results.filter(r => r.category === 'finance')),
      rh: calculateCategoryAverages(results.filter(r => r.category === 'rh')),
      production: calculateCategoryAverages(results.filter(r => r.category === 'production')),
      qualite: calculateCategoryAverages(results.filter(r => r.category === 'qualite'))
    };

    res.json({
      success: true,
      summary,
      period: `${days} derniers jours`,
      categories: KPI_CATEGORIES
    });

  } catch (error) {
    console.error('Error generating KPI summary:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to generate KPI summary' 
    });
  }
});

// GET /api/extended-kpis/definitions - Récupérer les définitions des KPIs
router.get('/definitions', async (req, res) => {
  try {
    const { category } = req.query;

    let definitions = KPI_DEFINITIONS;
    
    if (category) {
      definitions = getKpisByCategory(category as keyof typeof KPI_CATEGORIES);
    }

    res.json({
      success: true,
      definitions,
      categories: KPI_CATEGORIES,
      count: definitions.length
    });

  } catch (error) {
    console.error('Error fetching KPI definitions:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch KPI definitions' 
    });
  }
});

// Fonction utilitaire pour calculer les moyennes par catégorie
function calculateCategoryAverages(records: any[]) {
  if (records.length === 0) return {};

  const sums: any = {};
  const counts: any = {};

  records.forEach(record => {
    Object.keys(record).forEach(key => {
      if (key !== 'id' && key !== 'siteId' && key !== 'programId' && 
          key !== 'date' && key !== 'category' && key !== 'createdAt' && 
          record[key] !== null) {
        
        const value = parseFloat(record[key]);
        if (!isNaN(value)) {
          sums[key] = (sums[key] || 0) + value;
          counts[key] = (counts[key] || 0) + 1;
        }
      }
    });
  });

  const averages: any = {};
  Object.keys(sums).forEach(key => {
    if (counts[key] > 0) {
      averages[key] = {
        average: (sums[key] / counts[key]).toFixed(2),
        count: counts[key]
      };
    }
  });

  return averages;
}

export default router;