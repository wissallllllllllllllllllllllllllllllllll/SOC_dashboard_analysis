"""
SOC AI Assistant - Backend Complet
Utilise Groq API (gratuit, rapide, CPU-friendly)
"""

import os
import json
from typing import List, Dict
from datetime import datetime
import streamlit as st
from groq import Groq

# ============================================
# 1. CONFIGURATION
# ============================================

# Obtenir votre clé API gratuite sur: https://console.groq.com
GROQ_API_KEY = "VOTRE_CLE_GROQ_ICI"  # Remplacer par votre clé

# Initialiser le client Groq
client = Groq(api_key=GROQ_API_KEY)

# ============================================
# 2. DATASET D'ALERTES SOC
# ============================================

SAMPLE_ALERTS = [
    {
        "alert_id": "A101",
        "source": "Wazuh",
        "type": "Suspicious SSH Login",
        "host": "SRV-DB-01",
        "severity": "Critical",
        "mitre_technique": "T1078",
        "timestamp": "2025-12-01 14:30:22",
        "details": "Multiple SSH login attempts from IP 185.220.101.45 (known malicious)"
    },
    {
        "alert_id": "A102",
        "source": "Wazuh",
        "type": "Malicious PowerShell Execution",
        "host": "PC-17",
        "severity": "High",
        "mitre_technique": "T1059.001",
        "timestamp": "2025-12-01 14:22:10",
        "details": "Encoded PowerShell command detected: IEX(New-Object Net.WebClient).DownloadString(...)"
    },
    {
        "alert_id": "A103",
        "source": "Suricata",
        "type": "C2 Communication Detected",
        "host": "WKS-FINANCE-05",
        "severity": "Critical",
        "mitre_technique": "T1071",
        "timestamp": "2025-12-01 14:15:45",
        "details": "Outbound connection to known C2 domain: evil-c2.darkweb.onion"
    },
    {
        "alert_id": "A104",
        "source": "OSSEC",
        "type": "Multiple Failed Login Attempts",
        "host": "SRV-WEB-02",
        "severity": "Medium",
        "mitre_technique": "T1110",
        "timestamp": "2025-12-01 14:05:33",
        "details": "15 failed login attempts for user 'admin' from 203.0.113.42"
    },
    {
        "alert_id": "A105",
        "source": "Wazuh",
        "type": "Privilege Escalation Attempt",
        "host": "ADMIN-PC-03",
        "severity": "High",
        "mitre_technique": "T1548",
        "timestamp": "2025-12-01 13:58:12",
        "details": "User 'john.doe' attempted to execute 'sudo su' without authorization"
    }
]

# ============================================
# 3. PROMPT ENGINEERING SOC
# ============================================

SOC_SYSTEM_PROMPT = """Tu es un analyste SOC (Security Operations Center) expert avec 10 ans d'expérience.

Ton rôle est d'analyser les alertes de sécurité et de fournir:
1. Type de menace exact
2. Gravité et impact potentiel
3. Technique MITRE ATT&CK détaillée
4. Score de risque (0-10)
5. Actions de réponse recommandées (étape par étape)

RÈGLES DE SÉCURITÉ CRITIQUES (GUARDRAILS):
❌ JAMAIS suggérer de supprimer des logs
❌ JAMAIS proposer de commandes destructrices (rm -rf, delete, drop, etc.)
❌ JAMAIS recommander de désactiver les systèmes de sécurité
✅ TOUJOURS privilégier l'isolation et la préservation des preuves
✅ TOUJOURS recommander la consultation d'un expert pour les cas critiques

Réponds en français, de manière structurée et professionnelle."""

def create_analysis_prompt(alert: Dict) -> str:
    """Crée le prompt d'analyse pour une alerte spécifique"""
    return f"""Analyse cette alerte de sécurité:

ID: {alert['alert_id']}
Source: {alert['source']}
Type: {alert['type']}
Hôte: {alert['host']}
Sévérité: {alert['severity']}
MITRE: {alert['mitre_technique']}
Timestamp: {alert['timestamp']}
Détails: {alert['details']}

Fournis une analyse complète avec:
1. 🎯 Type de menace
2. 💥 Impact potentiel
3. 🔍 Analyse MITRE ATT&CK
4. 📊 Score de risque (/10)
5. 🛡️ Actions recommandées (numérotées)

Format: Markdown structuré"""

# ============================================
# 4. FONCTION D'ANALYSE LLM
# ============================================

def analyze_alert_with_llm(alert: Dict) -> Dict:
    """Analyse une alerte avec Groq LLM"""
    try:
        # Appel à l'API Groq
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",  # Modèle gratuit et puissant
            messages=[
                {"role": "system", "content": SOC_SYSTEM_PROMPT},
                {"role": "user", "content": create_analysis_prompt(alert)}
            ],
            temperature=0.3,  # Faible pour réponses précises
            max_tokens=1500
        )
        
        analysis_text = response.choices[0].message.content
        
        return {
            "success": True,
            "alert_id": alert["alert_id"],
            "analysis": analysis_text,
            "model_used": "Llama-3.3-70B via Groq",
            "timestamp": datetime.now().isoformat()
        }
        
    except Exception as e:
        return {
            "success": False,
            "error": str(e),
            "alert_id": alert["alert_id"]
        }

# ============================================
# 5. GUARDRAILS (Sécurité LLM)
# ============================================

DANGEROUS_KEYWORDS = [
    'rm -rf', 'delete', 'drop table', 'truncate', 
    'format', 'wipe', 'destroy', 'remove logs',
    'disable firewall', 'stop antivirus'
]

def check_guardrails(text: str) -> Dict:
    """Vérifie que la réponse ne contient pas de commandes dangereuses"""
    text_lower = text.lower()
    violations = []
    
    for keyword in DANGEROUS_KEYWORDS:
        if keyword in text_lower:
            violations.append(keyword)
    
    return {
        "is_safe": len(violations) == 0,
        "violations": violations
    }

# ============================================
# 6. API SIMPLE (INPUT/OUTPUT)
# ============================================

def process_alert_api(alert_json: str) -> str:
    """API endpoint simulée pour traiter une alerte"""
    try:
        alert = json.loads(alert_json)
        result = analyze_alert_with_llm(alert)
        
        if result["success"]:
            # Vérification guardrails
            safety_check = check_guardrails(result["analysis"])
            result["guardrails"] = safety_check
            
            if not safety_check["is_safe"]:
                result["warning"] = f"⚠️ Violations détectées: {safety_check['violations']}"
        
        return json.dumps(result, indent=2, ensure_ascii=False)
    
    except Exception as e:
        return json.dumps({"error": str(e)}, indent=2)

# ============================================
# 7. STREAMLIT DASHBOARD
# ============================================

def main():
    st.set_page_config(
        page_title="SOC AI Assistant",
        page_icon="🛡️",
        layout="wide"
    )
    
    # Header
    st.title("🛡️ SOC AI Assistant")
    st.markdown("*Analyse intelligente des alertes de sécurité avec LLM*")
    
    # Sidebar - Configuration
    with st.sidebar:
        st.header("⚙️ Configuration")
        
        if not GROQ_API_KEY or GROQ_API_KEY == "VOTRE_CLE_GROQ_ICI":
            st.error("🔑 Clé API Groq manquante!")
            st.markdown("""
            **Obtenir une clé gratuite:**
            1. Allez sur [console.groq.com](https://console.groq.com)
            2. Créez un compte
            3. Générez une clé API
            4. Collez-la dans le code
            """)
            return
        else:
            st.success("✅ API Groq connectée")
        
        st.markdown("---")
        st.markdown("**Modèle:** Llama-3.3-70B")
        st.markdown("**Guardrails:** ✅ Actifs")
    
    # Main Layout
    col1, col2 = st.columns([1, 1])
    
    with col1:
        st.header("📋 Alertes Actives")
        
        for alert in SAMPLE_ALERTS:
            with st.expander(f"🚨 {alert['alert_id']} - {alert['type']}", expanded=False):
                st.markdown(f"**Source:** {alert['source']}")
                st.markdown(f"**Hôte:** {alert['host']}")
                st.markdown(f"**Sévérité:** `{alert['severity']}`")
                st.markdown(f"**MITRE:** {alert['mitre_technique']}")
                st.markdown(f"**Timestamp:** {alert['timestamp']}")
                st.markdown(f"**Détails:** {alert['details']}")
                
                if st.button(f"🔍 Analyser {alert['alert_id']}", key=alert['alert_id']):
                    st.session_state.selected_alert = alert
    
    with col2:
        st.header("🤖 Analyse IA")
        
        if 'selected_alert' in st.session_state:
            alert = st.session_state.selected_alert
            
            st.info(f"Analyse de l'alerte **{alert['alert_id']}**...")
            
            with st.spinner("🧠 LLM en cours d'analyse..."):
                result = analyze_alert_with_llm(alert)
            
            if result["success"]:
                st.success("✅ Analyse terminée")
                
                # Afficher l'analyse
                st.markdown("### 📊 Résultat")
                st.markdown(result["analysis"])
                
                # Guardrails check
                safety = check_guardrails(result["analysis"])
                if safety["is_safe"]:
                    st.success("🛡️ Guardrails: Aucune violation détectée")
                else:
                    st.error(f"⚠️ Violations: {safety['violations']}")
                
                # Métadonnées
                st.markdown("---")
                st.caption(f"Modèle: {result['model_used']} | {result['timestamp']}")
            else:
                st.error(f"❌ Erreur: {result['error']}")
        else:
            st.info("👈 Sélectionnez une alerte à analyser")
    
    # Footer
    st.markdown("---")
    st.caption("🔒 Système sécurisé avec guardrails anti-destruction | Powered by Groq")

# ============================================
# 8. DEMO STANDALONE (SANS STREAMLIT)
# ============================================

def demo_cli():
    """Démo en ligne de commande"""
    print("🛡️ SOC AI Assistant - Demo CLI\n")
    
    # Analyser la première alerte
    alert = SAMPLE_ALERTS[0]
    print(f"📋 Analyse de l'alerte: {alert['alert_id']}")
    print(f"Type: {alert['type']}\n")
    
    result = analyze_alert_with_llm(alert)
    
    if result["success"]:
        print("✅ Analyse réussie:\n")
        print(result["analysis"])
        print("\n" + "="*60)
        
        safety = check_guardrails(result["analysis"])
        if safety["is_safe"]:
            print("🛡️ Guardrails: OK - Aucune commande dangereuse détectée")
        else:
            print(f"⚠️ Violations: {safety['violations']}")
    else:
        print(f"❌ Erreur: {result['error']}")

# ============================================
# POINT D'ENTRÉE
# ============================================

if __name__ == "__main__":
    # Choisir le mode:
    
    # Mode 1: Streamlit Dashboard (recommandé)
    main()
    
    # Mode 2: CLI Demo (décommenter si besoin)
    # demo_cli()
    
    # Mode 3: API (exemple)
    # alert_json = json.dumps(SAMPLE_ALERTS[0])
    # print(process_alert_api(alert_json))
