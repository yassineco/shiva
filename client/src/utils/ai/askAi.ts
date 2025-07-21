import { AiResponse, KpiAnalysisContext, FilterSuggestion, ActionItem, VisualData } from '../../../shared/types/ai';

interface AskAiParams {
  question: string;
  context: KpiAnalysisContext;
  conversationHistory?: Array<{ role: string; content: string }>;
}

export async function askAi({ question, context, conversationHistory = [] }: AskAiParams): Promise<AiResponse> {
  try {
    // Construction du prompt contextuel
    const systemPrompt = buildContextualPrompt(context);
    
    // Formatage de l'historique
    const messages = [
      { role: 'system', content: systemPrompt },
      ...conversationHistory.slice(-6), // Garde les 6 derniers échanges
      { role: 'user', content: question }
    ];

    const response = await fetch('/api/ai/ask', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ messages }),
      credentials: 'include'
    });

    if (!response.ok) {
      throw new Error(`Erreur API: ${response.status}`);
    }

    const data = await response.json();
    
    // Analyse de la réponse pour extraire des suggestions
    const aiResponse: AiResponse = {
      content: data.content,
      suggestedFilters: extractFilterSuggestions(data.content, context),
      actionItems: extractActionItems(data.content),
      visualData: extractVisualData(data.content)
    };

    return aiResponse;
    
  } catch (error) {
    console.error('Erreur lors de l\'appel à l\'IA:', error);
    return {
      content: "Désolé, je rencontre une difficulté technique. Pourriez-vous reformuler votre question ?",
      suggestedFilters: [],
      actionItems: [],
      visualData: []
    };
  }
}

function buildContextualPrompt(context: KpiAnalysisContext): string {
  const hierarchyStr = Object.entries(context.hierarchyPath)
    .filter(([, value]) => value)
    .map(([key, value]) => `${key}: "${value?.name}"`)
    .join(', ');

  const kpiStr = context.kpiData
    .map(kpi => `  - ${kpi.kpi}: ${kpi.value}${kpi.target ? ` (objectif: ${kpi.target})` : ''} [${kpi.status}]`)
    .join('\n');

  const performanceStr = context.performanceIndicators
    .map(perf => `  - ${perf.metric}: ${perf.current} (${perf.changePercent > 0 ? '+' : ''}${perf.changePercent.toFixed(1)}% vs période précédente)`)
    .join('\n');

  return `Tu es un assistant spécialisé en pilotage BPO pour les centres de contact.
Tu travailles pour SHIVA, une plateforme de pilotage opérationnel.

CONTEXTE UTILISATEUR:
- Rôle: ${context.role}
- Niveau hiérarchique: ${hierarchyStr}
- Période d'analyse: ${context.period}

DONNÉES KPI VISIBLES:
${kpiStr}

INDICATEURS DE PERFORMANCE:
${performanceStr}

INSTRUCTIONS DE RÉPONSE:
1. Réponds UNIQUEMENT en tant qu'expert BPO, jamais comme "assistant IA généraliste"
2. Base tes analyses sur les données KPI réelles fournies ci-dessus
3. Utilise des chiffres précis et des comparaisons
4. Propose des actions concrètes selon le rôle de l'utilisateur
5. Si des données manquent, suggère des filtres ou zooms spécifiques
6. Reste concis mais précis (maximum 200 mots)
7. Utilise le vocabulaire métier BPO (SLA, AHT, occupancy, shrinkage, CSAT, etc.)

EXEMPLES DE RÉPONSES ATTENDUES:
- "Votre marge de 28.5% dépasse l'objectif de 25%. Les sites Marina (performance 92.8%) et Palmier (95.2%) tirent les résultats."
- "L'absentéisme de 4.2% reste maîtrisé. Activité SFR Télévente affiche une marge solide de 26.8% vs objectif 25%."
- "Pour améliorer le SLA, je recommande: 1) Renforcer le staffing aux heures de pointe, 2) Formation objections équipes sous 85%."

RÉPONSE INTERDITES:
- "Je suis un assistant IA..."
- "Voici ce que je peux faire..."
- Réponses vagues sans chiffres
- Conseils génériques non contextualisés`;
}

function extractFilterSuggestions(content: string, context: KpiAnalysisContext) {
  const suggestions = [];
  
  // Détection de mentions de sites, activités, équipes
  const siteMatches = content.match(/site\s+(\w+)/gi);
  if (siteMatches) {
    siteMatches.forEach(match => {
      const siteName = match.split(' ')[1];
      suggestions.push({
        type: 'site' as const,
        value: siteName,
        label: `Filtrer sur le site ${siteName}`,
        reason: 'Mentionné dans l\'analyse'
      });
    });
  }
  
  // Détection de demandes de zoom
  if (content.toLowerCase().includes('zoom') || content.toLowerCase().includes('détail')) {
    if (context.hierarchyPath.site && !context.hierarchyPath.activity) {
      suggestions.push({
        type: 'activity' as const,
        value: 'all',
        label: 'Voir le détail par activité',
        reason: 'Analyse approfondie demandée'
      });
    }
  }
  
  return suggestions;
}

function extractActionItems(content: string) {
  const actions = [];
  
  // Recherche de mots-clés d'action
  const actionKeywords = ['recommande', 'suggère', 'conseil', 'améliorer', 'renforcer'];
  const sentences = content.split(/[.!?]/);
  
  sentences.forEach(sentence => {
    if (actionKeywords.some(keyword => sentence.toLowerCase().includes(keyword))) {
      actions.push({
        priority: 'medium' as const,
        action: sentence.trim(),
        impact: 'Amélioration opérationnelle',
        timeframe: 'Court terme'
      });
    }
  });
  
  return actions;
}

function extractVisualData(content: string) {
  const visualData = [];
  
  // Détection de listes ou tableaux dans le contenu
  const listMatches = content.match(/(\d+\.\s+.*?)(?=\d+\.|$)/g);
  if (listMatches && listMatches.length > 1) {
    visualData.push({
      type: 'list' as const,
      title: 'Actions recommandées',
      data: listMatches.map(item => ({ text: item.trim() }))
    });
  }
  
  return visualData;
}