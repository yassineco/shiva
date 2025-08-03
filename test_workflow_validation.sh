#!/bin/bash

# Script de validation pour les workflows Casablanca N8N
# Valide les composants critiques avant import dans n8n

set -e

echo "🔍 VALIDATION DES WORKFLOWS CASABLANCA"
echo "======================================"

# Configuration
WORKFLOWS_DIR="/home/yassine/IA/InsightSphere/workflows"
API_BASE="http://localhost:3001/api/n8n"
SPREADSHEET_ID="1bmH0CPX2hsRtyzE41pktmbIHP0DAF-xCXLJ2sa37O5Q"

# Couleurs pour l'affichage
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Fonction utilitaire pour affichage
print_status() {
    local status=$1
    local message=$2
    case $status in
        "SUCCESS") echo -e "${GREEN}✅ $message${NC}" ;;
        "ERROR") echo -e "${RED}❌ $message${NC}" ;;
        "WARNING") echo -e "${YELLOW}⚠️  $message${NC}" ;;
        "INFO") echo -e "${BLUE}ℹ️  $message${NC}" ;;
    esac
}

# 1. Validation des fichiers workflow
echo -e "\n${BLUE}1. VALIDATION DES FICHIERS WORKFLOW${NC}"
echo "----------------------------------------"

workflows=(
    "workflow_casablanca_ultra_compatible.json"
    "workflow_casablanca_simple.json"
    "workflow_casablanca_ai_fixed.json"
)

for workflow in "${workflows[@]}"; do
    file_path="$WORKFLOWS_DIR/$workflow"
    
    if [ -f "$file_path" ]; then
        print_status "SUCCESS" "Fichier trouvé: $workflow"
        
        # Validation JSON
        if python3 -m json.tool "$file_path" > /dev/null 2>&1; then
            print_status "SUCCESS" "JSON valide: $workflow"
        else
            print_status "ERROR" "JSON invalide: $workflow"
            continue
        fi
        
        # Vérification des nœuds critiques
        nodes_count=$(jq '.nodes | length' "$file_path")
        print_status "INFO" "Nœuds trouvés: $nodes_count"
        
        # Vérification des connexions
        connections_count=$(jq '.connections | length' "$file_path")
        print_status "INFO" "Connexions trouvées: $connections_count"
        
    else
        print_status "ERROR" "Fichier manquant: $workflow"
    fi
done

# 2. Test de l'API InsightSphere
echo -e "\n${BLUE}2. TEST DE L'API INSIGHTSPHERE${NC}"
echo "----------------------------------------"

# Test de disponibilité de l'API
if curl -s -f http://localhost:3001/health > /dev/null 2>&1; then
    print_status "SUCCESS" "API InsightSphere accessible"
    
    # Test des endpoints spécifiques
    endpoints=(
        "/api/n8n/sites"
        "/api/n8n/programs" 
        "/api/n8n/kpis"
        "/api/n8n/revenue-data"
    )
    
    for endpoint in "${endpoints[@]}"; do
        if curl -s -f "http://localhost:3001$endpoint" > /dev/null 2>&1; then
            print_status "SUCCESS" "Endpoint accessible: $endpoint"
        else
            print_status "WARNING" "Endpoint inaccessible: $endpoint"
        fi
    done
    
else
    print_status "ERROR" "API InsightSphere non accessible sur localhost:3001"
    print_status "INFO" "Démarrez l'API avec: npm run dev"
fi

# 3. Test de l'accès Google Sheets
echo -e "\n${BLUE}3. TEST GOOGLE SHEETS API${NC}"
echo "----------------------------------------"

# Vérification des credentials Google
if [ -f "/home/yassine/IA/InsightSphere/.env" ]; then
    if grep -q "GOOGLE_SHEETS_" "/home/yassine/IA/InsightSphere/.env"; then
        print_status "SUCCESS" "Variables Google Sheets trouvées dans .env"
    else
        print_status "WARNING" "Variables Google Sheets manquantes dans .env"
    fi
else
    print_status "WARNING" "Fichier .env non trouvé"
fi

# Test d'accès direct aux Google Sheets (nécessite des credentials)
print_status "INFO" "Pour tester l'accès Google Sheets, configurez les credentials d'abord"

# 4. Validation de la structure des données de test
echo -e "\n${BLUE}4. GÉNÉRATION DE DONNÉES DE TEST${NC}"
echo "----------------------------------------"

# Création de données de test pour validation
test_data_sites='[
  {
    "name": "Casablanca Centre",
    "code": "CAS001",
    "manager": "Ahmed Benali",
    "revenue_target": 150000,
    "active": true
  },
  {
    "name": "Casablanca Nord",
    "code": "CAS002", 
    "manager": "Fatima Alami",
    "revenue_target": 120000,
    "active": true
  }
]'

test_data_kpis='[
  {
    "site_code": "CAS001",
    "program_name": "Formation Excel",
    "date": "2024-01-15",
    "revenue": 25000,
    "participants": 45,
    "satisfaction": 4.2
  },
  {
    "site_code": "CAS002", 
    "program_name": "Formation Python",
    "date": "2024-01-15",
    "revenue": 30000,
    "participants": 38,
    "satisfaction": 4.5
  }
]'

# Sauvegarde des données de test
echo "$test_data_sites" > "/tmp/test_sites.json"
echo "$test_data_kpis" > "/tmp/test_kpis.json"

print_status "SUCCESS" "Données de test générées dans /tmp/"

# 5. Instructions pour l'import N8N
echo -e "\n${BLUE}5. INSTRUCTIONS D'IMPORT N8N${NC}"
echo "----------------------------------------"

print_status "INFO" "Étapes pour importer le workflow dans n8n:"
echo "   1. Ouvrez votre interface n8n"
echo "   2. Cliquez sur 'Import workflow'"
echo "   3. Sélectionnez le fichier: workflow_casablanca_ultra_compatible.json"
echo "   4. Configurez les credentials Google API"
echo "   5. Testez l'exécution manuelle"

# 6. Script de test POST vers l'API
echo -e "\n${BLUE}6. TEST DE POST D'EXEMPLE${NC}"
echo "----------------------------------------"

if curl -s -f http://localhost:3001/health > /dev/null 2>&1; then
    print_status "INFO" "Test de POST vers l'API..."
    
    # Test POST sites
    response=$(curl -s -w "%{http_code}" -X POST \
        -H "Content-Type: application/json" \
        -d "$test_data_sites" \
        "http://localhost:3001/api/n8n/sites" 2>/dev/null)
    
    http_code="${response: -3}"
    if [ "$http_code" = "200" ] || [ "$http_code" = "201" ]; then
        print_status "SUCCESS" "POST /api/n8n/sites fonctionne (Code: $http_code)"
    else
        print_status "WARNING" "POST /api/n8n/sites code: $http_code"
    fi
    
    # Test POST KPIs
    response=$(curl -s -w "%{http_code}" -X POST \
        -H "Content-Type: application/json" \
        -d "$test_data_kpis" \
        "http://localhost:3001/api/n8n/revenue-data" 2>/dev/null)
    
    http_code="${response: -3}"
    if [ "$http_code" = "200" ] || [ "$http_code" = "201" ]; then
        print_status "SUCCESS" "POST /api/n8n/revenue-data fonctionne (Code: $http_code)"
    else
        print_status "WARNING" "POST /api/n8n/revenue-data code: $http_code"
    fi
else
    print_status "WARNING" "API non disponible - tests POST ignorés"
fi

# 7. Résumé et recommandations
echo -e "\n${BLUE}7. RÉSUMÉ ET RECOMMANDATIONS${NC}"
echo "----------------------------------------"

print_status "INFO" "Workflow recommandé: workflow_casablanca_ultra_compatible.json"
print_status "INFO" "Alternative: workflow_casablanca_simple.json"
print_status "INFO" "Avec IA: workflow_casablanca_ai_fixed.json (nécessite clé OpenAI)"

echo -e "\n${GREEN}🚀 PRÊT POUR LES TESTS N8N!${NC}"
echo "Importez le workflow et configurez les credentials Google API."

# Nettoyage
rm -f /tmp/test_sites.json /tmp/test_kpis.json

echo -e "\n✅ Validation terminée!"
