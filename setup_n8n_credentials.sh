#!/bin/bash

# Script d'aide à la configuration des credentials Google pour N8N
# Génère les informations nécessaires pour configurer n8n

echo "🔐 CONFIGURATION GOOGLE API POUR N8N"
echo "===================================="

# Vérification des fichiers de credentials existants
CREDS_DIR="/home/yassine/IA/InsightSphere"
SERVICE_ACCOUNT_FILE=""

echo "🔍 Recherche des fichiers de credentials..."

# Recherche de fichiers JSON de service account
for file in "$CREDS_DIR"/*.json; do
    if [ -f "$file" ] && grep -q "service_account" "$file" 2>/dev/null; then
        SERVICE_ACCOUNT_FILE="$file"
        echo "✅ Fichier service account trouvé: $file"
        break
    fi
done

if [ -z "$SERVICE_ACCOUNT_FILE" ]; then
    echo "❌ Aucun fichier service account trouvé"
    echo ""
    echo "📋 ÉTAPES POUR CRÉER UN SERVICE ACCOUNT:"
    echo "1. Allez sur Google Cloud Console: https://console.cloud.google.com"
    echo "2. Créez un nouveau projet ou sélectionnez un projet existant"
    echo "3. Activez l'API Google Sheets: https://console.cloud.google.com/apis/library/sheets.googleapis.com"
    echo "4. Créez un service account:"
    echo "   - IAM & Admin > Service Accounts"
    echo "   - Create Service Account"
    echo "   - Téléchargez la clé JSON"
    echo "5. Partagez le spreadsheet avec l'email du service account"
    echo ""
    echo "💾 Sauvegardez le fichier JSON dans: $CREDS_DIR/"
    exit 1
fi

echo ""
echo "📊 INFORMATIONS DU SERVICE ACCOUNT:"
echo "===================================="

# Extraction des informations du service account
CLIENT_EMAIL=$(jq -r '.client_email' "$SERVICE_ACCOUNT_FILE" 2>/dev/null || echo "N/A")
PROJECT_ID=$(jq -r '.project_id' "$SERVICE_ACCOUNT_FILE" 2>/dev/null || echo "N/A")
PRIVATE_KEY_ID=$(jq -r '.private_key_id' "$SERVICE_ACCOUNT_FILE" 2>/dev/null || echo "N/A")

echo "Email du service account: $CLIENT_EMAIL"
echo "Project ID: $PROJECT_ID"
echo "Private Key ID: $PRIVATE_KEY_ID"

echo ""
echo "🔗 CONFIGURATION DANS N8N:"
echo "=========================="
echo "1. Ouvrez n8n: http://localhost:5678"
echo "2. Allez dans Settings > Credentials"
echo "3. Cliquez sur 'Add Credential'"
echo "4. Sélectionnez 'Google Service Account'"
echo "5. Configurez:"
echo "   - Name: 'Google Sheets Casablanca'"
echo "   - Service Account Email: $CLIENT_EMAIL"
echo "   - Private Key: [Contenu du fichier JSON]"

echo ""
echo "📄 CONTENU DU FICHIER POUR N8N:"
echo "==============================="
if [ -f "$SERVICE_ACCOUNT_FILE" ]; then
    echo "Copiez ce contenu dans le champ 'Service Account Key' de n8n:"
    echo "---"
    cat "$SERVICE_ACCOUNT_FILE"
    echo ""
    echo "---"
fi

echo ""
echo "🔐 ACCÈS AU SPREADSHEET:"
echo "========================"
SPREADSHEET_ID="1bmH0CPX2hsRtyzE41pktmbIHP0DAF-xCXLJ2sa37O5Q"
echo "URL du spreadsheet: https://docs.google.com/spreadsheets/d/$SPREADSHEET_ID"
echo ""
echo "⚠️  IMPORTANT: Partagez ce spreadsheet avec l'email:"
echo "    $CLIENT_EMAIL"
echo "    (Permissions: Viewer suffisant)"

echo ""
echo "🧪 TEST DE CONNEXION:"
echo "====================="

# Test de base avec curl si possible
if command -v curl >/dev/null 2>&1; then
    echo "Test d'accès basique au spreadsheet..."
    
    # Ici on ne peut pas tester directement sans token OAuth, mais on peut vérifier si l'URL existe
    # Le vrai test se fera dans n8n
    echo "Le test complet se fera dans n8n après configuration des credentials."
fi

echo ""
echo "✅ ÉTAPES SUIVANTES:"
echo "==================="
echo "1. Configurez le credential dans n8n avec les informations ci-dessus"
echo "2. Importez le workflow: workflow_casablanca_ultra_compatible.json"
echo "3. Testez l'exécution manuelle"
echo "4. Configurez la planification automatique"

echo ""
echo "📞 En cas de problème:"
echo "- Vérifiez que l'API Google Sheets est activée"
echo "- Vérifiez que le service account a accès au spreadsheet"
echo "- Consultez les logs n8n pour plus de détails"
