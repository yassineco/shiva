import express from "express";

const router = express.Router();

// Endpoint pour déclencher le webhook n8n avec des données de test
router.post("/test-n8n-trigger", async (req, res) => {
  try {
    console.log("🔄 Déclenchement du webhook n8n de test...");
    
    // Données de test pour simuler un déclenchement
    const testData = {
      spreadsheetId: "1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms", // Google Sheets exemple public
      sheetName: "Class Data",
      timestamp: new Date().toISOString(),
      source: "SHIVA-Test-Trigger"
    };

    // Envoyer les données au webhook n8n
    const webhookUrl = "http://localhost:5678/webhook-test/shiva-explore-trigger";
    
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(testData)
    });

    if (response.ok) {
      const result = await response.text();
      console.log("✅ Webhook n8n déclenché avec succès");
      console.log("Réponse n8n:", result);
      
      res.json({
        success: true,
        message: "Webhook n8n déclenché avec succès",
        data: testData,
        n8nResponse: result
      });
    } else {
      throw new Error(`Erreur HTTP ${response.status}: ${response.statusText}`);
    }

  } catch (error) {
    console.error("❌ Erreur lors du déclenchement du webhook n8n:", error);
    
    res.status(500).json({
      success: false,
      error: "Erreur lors du déclenchement du webhook n8n",
      details: error instanceof Error ? error.message : "Erreur inconnue"
    });
  }
});

// Endpoint pour tester la connectivité avec n8n
router.get("/test-n8n-connection", async (req, res) => {
  try {
    console.log("🔍 Test de connectivité avec n8n...");
    
    const n8nHealthUrl = "http://localhost:5678/healthz";
    
    const response = await fetch(n8nHealthUrl, {
      method: "GET",
      headers: {
        "Accept": "application/json",
      }
    });

    const isHealthy = response.ok;
    const status = response.status;
    
    console.log(`📊 n8n Status: ${status} - ${isHealthy ? 'OK' : 'KO'}`);
    
    res.json({
      success: true,
      n8nStatus: {
        healthy: isHealthy,
        statusCode: status,
        url: n8nHealthUrl
      },
      webhookUrl: "http://localhost:5678/webhook-test/shiva-explore-trigger",
      message: isHealthy ? "n8n est accessible" : "n8n n'est pas accessible"
    });

  } catch (error) {
    console.error("❌ Erreur de connectivité n8n:", error);
    
    res.json({
      success: false,
      n8nStatus: {
        healthy: false,
        error: error instanceof Error ? error.message : "Erreur de connexion"
      },
      message: "Impossible de se connecter à n8n"
    });
  }
});

export default router;