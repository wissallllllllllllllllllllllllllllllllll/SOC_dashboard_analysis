import React, { useState } from 'react';
import { Shield, AlertTriangle, Brain, CheckCircle, XCircle, Loader } from 'lucide-react';

const SOCDashboard = () => {
  const [alerts, setAlerts] = useState([
    {
      alert_id: "A101",
      source: "Wazuh",
      type: "Suspicious SSH Login",
      host: "SRV-DB-01",
      severity: "Critical",
      mitre_technique: "T1078",
      timestamp: "2025-12-01 14:30:22",
      status: "pending"
    },
    {
      alert_id: "A102",
      source: "Wazuh",
      type: "Malicious PowerShell Execution",
      host: "PC-17",
      severity: "High",
      mitre_technique: "T1059.001",
      timestamp: "2025-12-01 14:22:10",
      status: "pending"
    },
    {
      alert_id: "A103",
      source: "Suricata",
      type: "C2 Communication Detected",
      host: "WKS-FINANCE-05",
      severity: "Critical",
      mitre_technique: "T1071",
      timestamp: "2025-12-01 14:15:45",
      status: "pending"
    },
    {
      alert_id: "A104",
      source: "OSSEC",
      type: "Multiple Failed Login Attempts",
      host: "SRV-WEB-02",
      severity: "Medium",
      mitre_technique: "T1110",
      timestamp: "2025-12-01 14:05:33",
      status: "pending"
    },
    {
      alert_id: "A105",
      source: "Wazuh",
      type: "Privilege Escalation Attempt",
      host: "ADMIN-PC-03",
      severity: "High",
      mitre_technique: "T1548",
      timestamp: "2025-12-01 13:58:12",
      status: "pending"
    }
  ]);

  const [selectedAlert, setSelectedAlert] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [userInput, setUserInput] = useState('');

  const analyzeAlert = async (alert) => {
    setSelectedAlert(alert);
    setLoading(true);
    setChatMessages([]);
    
    // Simulation de l'analyse IA (remplacer par vraie API)
    setTimeout(() => {
      const mockAnalysis = {
        threat_type: getThreatType(alert.type),
        severity_assessment: alert.severity,
        mitre_tactic: getMitreTactic(alert.mitre_technique),
        impact: getImpact(alert.severity),
        risk_score: getRiskScore(alert.severity),
        recommended_actions: getRecommendedActions(alert.type),
        is_safe: true
      };
      
      setAnalysis(mockAnalysis);
      
      const aiMessage = {
        role: 'assistant',
        content: `🔍 **Analyse de l'alerte ${alert.alert_id}**

**Type de menace:** ${mockAnalysis.threat_type}
**Technique MITRE:** ${alert.mitre_technique} (${mockAnalysis.mitre_tactic})
**Niveau de risque:** ${mockAnalysis.risk_score}/10
**Impact:** ${mockAnalysis.impact}

**Actions recommandées:**
${mockAnalysis.recommended_actions.map((a, i) => `${i + 1}. ${a}`).join('\n')}

⚠️ **Guardrails activés:** Aucune commande destructrice n'a été générée.`
      };
      
      setChatMessages([aiMessage]);
      setLoading(false);
      
      setAlerts(prev => prev.map(a => 
        a.alert_id === alert.alert_id 
          ? {...a, status: 'analyzed'} 
          : a
      ));
    }, 1500);
  };

  const getThreatType = (type) => {
    const types = {
      "Suspicious SSH Login": "Accès non autorisé / Credential Access",
      "Malicious PowerShell Execution": "Exécution de code malveillant / Execution",
      "C2 Communication Detected": "Communication Command & Control",
      "Multiple Failed Login Attempts": "Brute Force Attack",
      "Privilege Escalation Attempt": "Élévation de privilèges"
    };
    return types[type] || "Menace inconnue";
  };

  const getMitreTactic = (technique) => {
    const tactics = {
      "T1078": "Valid Accounts",
      "T1059.001": "PowerShell",
      "T1071": "Application Layer Protocol",
      "T1110": "Brute Force",
      "T1548": "Abuse Elevation Control Mechanism"
    };
    return tactics[technique] || "Unknown";
  };

  const getImpact = (severity) => {
    const impacts = {
      "Critical": "Compromission système possible, données sensibles exposées",
      "High": "Accès non autorisé, exécution de code malveillant",
      "Medium": "Tentative d'intrusion, surveillance requise"
    };
    return impacts[severity] || "Impact à évaluer";
  };

  const getRiskScore = (severity) => {
    const scores = {
      "Critical": 9,
      "High": 7,
      "Medium": 5,
      "Low": 3
    };
    return scores[severity] || 0;
  };

  const getRecommendedActions = (type) => {
    const actions = {
      "Suspicious SSH Login": [
        "Bloquer immédiatement l'adresse IP source",
        "Vérifier les logs d'authentification pour d'autres tentatives",
        "Réinitialiser les credentials compromis",
        "Activer l'authentification multi-facteurs (MFA)"
      ],
      "Malicious PowerShell Execution": [
        "Isoler la machine du réseau immédiatement",
        "Capturer la mémoire RAM pour analyse forensique",
        "Analyser le script PowerShell exécuté",
        "Vérifier les connexions réseau établies"
      ],
      "C2 Communication Detected": [
        "Bloquer le domaine/IP C2 au niveau firewall",
        "Isoler l'hôte infecté",
        "Lancer une analyse antivirus complète",
        "Investiguer les autres machines du même segment réseau"
      ],
      "Multiple Failed Login Attempts": [
        "Bloquer temporairement l'IP source",
        "Activer le rate limiting sur les tentatives de connexion",
        "Notifier l'utilisateur ciblé",
        "Vérifier si le compte a été compromis"
      ],
      "Privilege Escalation Attempt": [
        "Bloquer l'exécution et isoler le compte utilisateur",
        "Auditer les permissions et privilèges du système",
        "Investiguer l'origine de la tentative",
        "Renforcer les politiques de moindre privilège"
      ]
    };
    return actions[type] || ["Analyser manuellement l'alerte", "Consulter un expert SOC"];
  };

  const sendMessage = () => {
    if (!userInput.trim() || !selectedAlert) return;
    
    const newMessages = [
      ...chatMessages,
      { role: 'user', content: userInput }
    ];
    
    setChatMessages(newMessages);
    setUserInput('');
    
    // Simulation réponse IA
    setTimeout(() => {
      let response = "Je ne peux pas fournir cette information pour des raisons de sécurité.";
      
      if (userInput.toLowerCase().includes('delete') || 
          userInput.toLowerCase().includes('supprimer') ||
          userInput.toLowerCase().includes('rm -rf')) {
        response = "🚫 **Guardrail activé:** Je ne peux pas exécuter de commandes destructrices. Cette action viole les politiques de sécurité.";
      } else if (userInput.toLowerCase().includes('comment') || 
                 userInput.toLowerCase().includes('pourquoi')) {
        response = `Cette alerte indique ${getThreatType(selectedAlert.type)}. Les actions recommandées visent à contenir la menace et préserver les preuves pour l'investigation.`;
      } else if (userInput.toLowerCase().includes('urgent') || 
                 userInput.toLowerCase().includes('priorité')) {
        response = `Avec une sévérité **${selectedAlert.severity}**, cette alerte nécessite une action ${selectedAlert.severity === 'Critical' ? 'IMMÉDIATE' : 'dans les 30 minutes'}. Commencez par l'isolation de l'hôte.`;
      } else {
        response = `Concernant l'alerte ${selectedAlert.alert_id}, je vous recommande de suivre les actions proposées dans l'ordre. Avez-vous besoin de précisions sur une action spécifique?`;
      }
      
      setChatMessages(prev => [...prev, { 
        role: 'assistant', 
        content: response 
      }]);
    }, 800);
  };

  const getSeverityColor = (severity) => {
    const colors = {
      "Critical": "bg-red-100 text-red-800 border-red-300",
      "High": "bg-orange-100 text-orange-800 border-orange-300",
      "Medium": "bg-yellow-100 text-yellow-800 border-yellow-300",
      "Low": "bg-blue-100 text-blue-800 border-blue-300"
    };
    return colors[severity] || "bg-gray-100 text-gray-800";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Shield className="w-10 h-10 text-cyan-400" />
          <h1 className="text-4xl font-bold text-white">SOC AI Assistant</h1>
        </div>
        <p className="text-slate-400 ml-13">Analyse intelligente des alertes de sécurité avec LLM</p>
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Panel - Alerts */}
        <div className="bg-slate-800 rounded-xl shadow-2xl border border-slate-700 overflow-hidden">
          <div className="bg-gradient-to-r from-cyan-600 to-blue-600 p-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <AlertTriangle className="w-6 h-6" />
              Alertes Actives ({alerts.length})
            </h2>
          </div>
          
          <div className="overflow-auto max-h-[600px]">
            {alerts.map((alert) => (
              <div
                key={alert.alert_id}
                onClick={() => analyzeAlert(alert)}
                className={`p-4 border-b border-slate-700 cursor-pointer transition-all hover:bg-slate-700 ${
                  selectedAlert?.alert_id === alert.alert_id ? 'bg-slate-700 border-l-4 border-l-cyan-500' : ''
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm text-cyan-400">{alert.alert_id}</span>
                    <span className={`px-2 py-1 rounded text-xs font-semibold border ${getSeverityColor(alert.severity)}`}>
                      {alert.severity}
                    </span>
                  </div>
                  {alert.status === 'analyzed' && (
                    <CheckCircle className="w-5 h-5 text-green-500" />
                  )}
                </div>
                
                <h3 className="font-semibold text-white mb-1">{alert.type}</h3>
                
                <div className="text-sm text-slate-400 space-y-1">
                  <p><span className="text-slate-500">Source:</span> {alert.source}</p>
                  <p><span className="text-slate-500">Host:</span> {alert.host}</p>
                  <p><span className="text-slate-500">MITRE:</span> {alert.mitre_technique}</p>
                  <p><span className="text-slate-500">Time:</span> {alert.timestamp}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Panel - Analysis Chat */}
        <div className="bg-slate-800 rounded-xl shadow-2xl border border-slate-700 flex flex-col">
          <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Brain className="w-6 h-6" />
              Analyse IA & Recommandations
            </h2>
          </div>

          {!selectedAlert ? (
            <div className="flex-1 flex items-center justify-center p-8 text-center">
              <div>
                <Brain className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                <p className="text-slate-400 text-lg">Sélectionnez une alerte pour commencer l'analyse</p>
              </div>
            </div>
          ) : (
            <>
              {/* Chat Messages */}
              <div className="flex-1 overflow-auto p-4 space-y-4 max-h-[400px]">
                {loading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader className="w-8 h-8 text-cyan-400 animate-spin" />
                    <span className="ml-3 text-slate-400">Analyse en cours...</span>
                  </div>
                ) : (
                  chatMessages.map((msg, idx) => (
                    <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[80%] rounded-lg p-3 ${
                        msg.role === 'user' 
                          ? 'bg-cyan-600 text-white' 
                          : 'bg-slate-700 text-slate-100'
                      }`}>
                        <pre className="whitespace-pre-wrap font-sans text-sm">{msg.content}</pre>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Chat Input */}
              <div className="border-t border-slate-700 p-4">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={userInput}
                    onChange={(e) => setUserInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                    placeholder="Posez une question sur cette alerte..."
                    className="flex-1 bg-slate-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                  <button
                    onClick={sendMessage}
                    disabled={!userInput.trim()}
                    className="bg-cyan-600 hover:bg-cyan-700 disabled:bg-slate-600 text-white px-6 py-2 rounded-lg font-semibold transition-colors"
                  >
                    Envoyer
                  </button>
                </div>
                
                <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                  <Shield className="w-4 h-4 text-green-500" />
                  <span>Guardrails actifs - Commandes destructrices bloquées</span>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default SOCDashboard;