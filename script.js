/* ==========================================================================
   CyberAudit Hub - Application Logic (Vanilla JS)
   Gestione checklist 56 controlli (14 famiglie), scoring, dashboard dinamica,
   navigazione e persistenza in Local Storage.
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEY = 'cyberaudit_hub_assessment_v1';

  // Definizione delle 14 famiglie di cybersecurity (ordine coerente con radar e tabella Stitch)
  const FAMILIES = [
    { id: 'AC', name: 'Access Control', shortName: 'Access Ctrl' },
    { id: 'DP', name: 'Data Protection & Cryptography', shortName: 'Data Prot' },
    { id: 'IR', name: 'Incident Response', shortName: 'Incid Resp' },
    { id: 'SC', name: 'Supply Chain & Third Party', shortName: 'Supply Ch' },
    { id: 'VP', name: 'Vulnerability & Patch Mgmt', shortName: 'Vuln Mgmt' },
    { id: 'PE', name: 'Physical & Environmental Security', shortName: 'Phys Sec' },
    { id: 'NS', name: 'Network Security', shortName: 'Net Sec' },
    { id: 'IA', name: 'Identity & Authentication', shortName: 'IAM & Auth' },
    { id: 'CS', name: 'Cloud Infrastructure Security', shortName: 'Cloud Sec' },
    { id: 'AS', name: 'Application Security', shortName: 'AppSec' },
    { id: 'LM', name: 'Logging & Monitoring', shortName: 'Logging' },
    { id: 'BC', name: 'Business Continuity', shortName: 'Bus Cont' },
    { id: 'ES', name: 'Endpoint Security', shortName: 'Endpoint' },
    { id: 'GR', name: 'Governance & Risk Mgmt', shortName: 'Gov & Risk' }
  ];

  // Catalogo dimostrativo di 56 controlli (4 controlli per ciascuna delle 14 famiglie)
  // I dati iniziali includono 42 controlli valutati (score 1..6) e 14 non valutati (null).
  const DEFAULT_CONTROLS = [
    // 1. Access Control (AC) -> [3, 5, 5, 5]
    { id: 'AC-01', family: 'Access Control', description: 'Applicazione del principio del privilegio minimo (Least Privilege) per tutti gli account aziendali e di servizio.', score: 5, note: 'Verificata matrice RBAC su Active Directory e portale cloud.' },
    { id: 'AC-02', family: 'Access Control', description: 'Revisione periodica trimestrale dei diritti di accesso e revoca tempestiva per utenti cessati o trasferiti.', score: 3, note: 'Revisione svolta semestralmente anziché trimestralmente; processo parzialmente manuale.' },
    { id: 'AC-03', family: 'Access Control', description: 'Gestione dedicata degli accessi privilegiati (PAM) con session recording per amministratori di sistema.', score: 5, note: 'Soluzione PAM operativa con registrazione sessioni SSH/RDP.' },
    { id: 'AC-04', family: 'Access Control', description: 'Separazione dei compiti (Segregation of Duties) tra sviluppo, test e rilascio in produzione.', score: 5, note: 'Approvazione separata su pipeline CI/CD e ambiente produttivo.' },

    // 2. Data Protection & Cryptography (DP) -> [1, 4, 6, 6]
    { id: 'DP-01', family: 'Data Protection & Cryptography', description: 'Classificazione formale dei dati aziendali e dei dati dei clienti con regole di trattamento dedicate.', score: 4, note: 'Policy di classificazione definita; etichettatura automatica attiva solo su parte dei repository.' },
    { id: 'DP-02', family: 'Data Protection & Cryptography', description: 'Cifratura dei dati a riposo (Data at Rest) con algoritmi standard AES-256 su database, backup e storage.', score: 6, note: 'Cifratura AES-256 attiva su tutti i volumi, DB gestiti e snapshot con rotazione chiavi KMS.' },
    { id: 'DP-03', family: 'Data Protection & Cryptography', description: 'Cifratura dei dati in transito (TLS 1.2/1.3) su tutte le comunicazioni esterne e interne sensibili.', score: 6, note: 'TLS 1.3 obbligatorio su endpoint pubblici e mTLS tra microservizi critici.' },
    { id: 'DP-04', family: 'Data Protection & Cryptography', description: 'Protezione contro la perdita di dati (DLP) e mascheramento dei dati sensibili negli ambienti non produttivi.', score: 1, note: 'Rilevato utilizzo di dump di produzione non anonimizzati in ambiente di staging.' },

    // 3. Incident Response (IR) -> [2, 3, 5, null]
    { id: 'IR-01', family: 'Incident Response', description: 'Piano di risposta agli incidenti (IRP) documentato, approvato e aggiornato con ruoli e responsabilità chiari.', score: 5, note: 'IRP aggiornato a luglio 2024 con matrice RACI e contatti di escalation.' },
    { id: 'IR-02', family: 'Incident Response', description: 'Esecuzione di esercitazioni tabletop e simulazioni annuali di incidenti informatici con il team tecnico e legale.', score: 2, note: 'Nessuna simulazione tabletop svolta negli ultimi 18 mesi.' },
    { id: 'IR-03', family: 'Incident Response', description: 'Procedure e SLA definiti per la notifica tempestiva dei data breach ai clienti e alle autorità competenti.', score: 3, note: 'SLA contrattuale presente, ma manca un workflow automatizzato di comunicazione.' },
    { id: 'IR-04', family: 'Incident Response', description: 'Raccolta e conservazione forense delle evidenze digitali con integrità certificata (chain of custody).', score: null, note: '' },

    // 4. Supply Chain & Third Party (SC) -> [2, 3, 4, null]
    { id: 'SC-01', family: 'Supply Chain & Third Party', description: 'Valutazione di sicurezza preliminare (Due Diligence) per tutti i nuovi sub-fornitori critici prima dell’onboarding.', score: 4, note: 'Questionario vendor applicato ai fornitori Tier-1; estensione in corso ai Tier-2.' },
    { id: 'SC-02', family: 'Supply Chain & Third Party', description: 'Inclusione di clausole contrattuali di sicurezza informatica, auditability e protezione dati negli accordi con terze parti.', score: 3, note: 'Clausole standard presenti nei nuovi contratti; contratti legacy in fase di rinnovo.' },
    { id: 'SC-03', family: 'Supply Chain & Third Party', description: 'Monitoraggio continuo della postura di rischio dei fornitori critici e verifica annuale delle certificazioni.', score: 2, note: 'Manca un registro centralizzato aggiornato delle certificazioni SOC2/ISO dei sub-fornitori.' },
    { id: 'SC-04', family: 'Supply Chain & Third Party', description: 'Gestione e verifica della sicurezza della software supply chain tramite SBOM (Software Bill of Materials).', score: null, note: '' },

    // 5. Vulnerability & Patch Mgmt (VP) -> [2, 3, 6, null]
    { id: 'VP-01', family: 'Vulnerability & Patch Mgmt', description: 'Scansioni periodiche automatiche delle vulnerabilità su infrastruttura interna, esterna e container.', score: 6, note: 'Scansioni settimanali automatizzate con integrazione diretta nel sistema di ticketing.' },
    { id: 'VP-02', family: 'Vulnerability & Patch Mgmt', description: 'Rispetto degli SLA di patching per vulnerabilità critiche (entro 7-15 giorni) e alte (entro 30 giorni).', score: 2, note: 'Rilevate 4 patch critiche su server Linux aperte da oltre 45 giorni.' },
    { id: 'VP-03', family: 'Vulnerability & Patch Mgmt', description: 'Esecuzione di Penetration Test annuali da parte di terze parti indipendenti e tracciamento della remediation.', score: 3, note: 'PenTest svolto annualmente, ma remediation di alcuni finding medi ancora pianificata.' },
    { id: 'VP-04', family: 'Vulnerability & Patch Mgmt', description: 'Processo strutturato di Threat Intelligence e monitoraggio degli avvisi CVE per componenti critici.', score: null, note: '' },

    // 6. Physical & Environmental Security (PE) -> [4, 5, 5, 5]
    { id: 'PE-01', family: 'Physical & Environmental Security', description: 'Controllo degli accessi fisici ai data center e alle sedi tramite badge nominali e autenticazione biometrica.', score: 5, note: 'Data center primario certificato ISO 27001 / Tier III con doppio controllo badge e biometria.' },
    { id: 'PE-02', family: 'Physical & Environmental Security', description: 'Registrazione, accompagnamento e log di ingresso/uscita per tutti i visitatori e manutentori esterni.', score: 5, note: 'Registro elettronico visitatori verificato con conservazione log per 12 mesi.' },
    { id: 'PE-03', family: 'Physical & Environmental Security', description: 'Protezione ambientale dei locali tecnici (antincendio, rilevazione umidità, gruppi di continuità UPS e generatori).', score: 5, note: 'Impianto antincendio a gas inerte e test trimestrali su gruppi elettrogeni.' },
    { id: 'PE-04', family: 'Physical & Environmental Security', description: 'Smaltimento sicuro dei supporti fisici dismessi (wiping certificato o distruzione fisica documentata).', score: 4, note: 'Procedura definita con fornitore certificato; verbale dell’ultimo lotto in attesa di archiviazione.' },

    // 7. Network Security (NS) -> [3, 5, 5, null]
    { id: 'NS-01', family: 'Network Security', description: 'Segmentazione di rete tra ambienti produzione, sviluppo, DMZ e reti corporate mediante firewall e VLAN.', score: 5, note: 'Architettura VPC segregata per ambiente con regole firewall documentate.' },
    { id: 'NS-02', family: 'Network Security', description: 'Protezione perimetrale con firewall NGFW, sistemi IDS/IPS e mitigazione DDoS attiva sui servizi esposti.', score: 5, note: 'Protezione DDoS gestita attiva e regole IPS aggiornate quotidianamente.' },
    { id: 'NS-03', family: 'Network Security', description: 'Accesso remoto sicuro alla rete aziendale esclusivamente tramite VPN cifrata o architettura Zero Trust (ZTNA).', score: 3, note: 'VPN operativa con MFA, ma alcune regole split-tunnel risultano troppo permissive.' },
    { id: 'NS-04', family: 'Network Security', description: 'Revisione semestrale delle regole firewall e dismissione automatica delle regole obsolete o ridondanti.', score: null, note: '' },

    // 8. Identity & Authentication (IA) -> [4, 5, 5, null]
    { id: 'IA-01', family: 'Identity & Authentication', description: 'Autenticazione a più fattori (MFA) obbligatoria per tutti gli utenti interni, accessi remoti e console amministrative.', score: 5, note: 'MFA applicata globalmente tramite IdP aziendale con token hardware per gli amministratori.' },
    { id: 'IA-02', family: 'Identity & Authentication', description: 'Integrazione Single Sign-On (SSO) centralizzata (SAML 2.0 / OIDC) per le applicazioni critiche e il cloud.', score: 5, note: 'SSO attivo su oltre il 90% delle applicazioni aziendali.' },
    { id: 'IA-03', family: 'Identity & Authentication', description: 'Policy robuste per password, blocco automatico dopo tentativi falliti e rotazione segreti delle utenze tecniche.', score: 4, note: 'Policy password conforme; rotazione di alcune chiavi API legacy ancora semestrale.' },
    { id: 'IA-04', family: 'Identity & Authentication', description: 'Lifecycle automatizzato delle identità (Joiner-Mover-Leaver) sincronizzato con il sistema HR.', score: null, note: '' },

    // 9. Cloud Infrastructure Security (CS) -> [1, 5, 6, null]
    { id: 'CS-01', family: 'Cloud Infrastructure Security', description: 'Configurazione sicura (Hardening) degli account cloud e utilizzo di strumenti CSPM per rilevare misconfigurazioni.', score: 5, note: 'CSPM attivo con alert automatici su deviazioni rispetto al benchmark CIS.' },
    { id: 'CS-02', family: 'Cloud Infrastructure Security', description: 'Isolamento dei workload multi-tenant e gestione sicura dei bucket di storage senza esposizione pubblica accidentale.', score: 6, note: 'Block Public Access forzato a livello di organizzazione cloud su tutti gli account.' },
    { id: 'CS-03', family: 'Cloud Infrastructure Security', description: 'Gestione sicura dei segreti, certificati e chiavi infrastrutturali tramite Vault centralizzato e Infrastructure as Code.', score: 1, note: 'Individuate credenziali di servizio in chiaro all’interno di due repository Terraform interni.' },
    { id: 'CS-04', family: 'Cloud Infrastructure Security', description: 'Sicurezza dei cluster Kubernetes e scansione delle immagini container prima del deploy in produzione.', score: null, note: '' },

    // 10. Application Security (AS) -> [2, 3, 6, null]
    { id: 'AS-01', family: 'Application Security', description: 'Ciclo di sviluppo sicuro (SSDLC) con analisi statica del codice (SAST) integrata nelle pipeline CI/CD.', score: 6, note: 'SAST bloccante attivo su ogni pull request verso il branch principale.' },
    { id: 'AS-02', family: 'Application Security', description: 'Analisi delle librerie open-source (SCA) per individuare dipendenze vulnerabili o licenze non conformi.', score: 3, note: 'Strumento SCA configurato in modalità informativa; mancano soglie di blocco per CVE critiche.' },
    { id: 'AS-03', family: 'Application Security', description: 'Protezione delle applicazioni web e API esposte mediante WAF aggiornato contro le vulnerabilità OWASP Top 10.', score: 2, note: 'WAF in modalità detection-only su due API gateway critici esposti al pubblico.' },
    { id: 'AS-04', family: 'Application Security', description: 'Formazione annuale obbligatoria su Secure Coding per tutto il personale di sviluppo.', score: null, note: '' },

    // 11. Logging & Monitoring (LM) -> [3, 5, 5, null]
    { id: 'LM-01', family: 'Logging & Monitoring', description: 'Raccolta centralizzata dei log di sicurezza (sistemi, firewall, cloud, IdP) su piattaforma SIEM.', score: 5, note: 'SIEM operativo con ingestione continua da cloud, firewall e identity provider.' },
    { id: 'LM-02', family: 'Logging & Monitoring', description: 'Monitoraggio continuo degli eventi di sicurezza e regole di correlazione con alerting verso il team SOC.', score: 5, note: 'SOC gestito attivo H24 con playbook di triage per eventi ad alta criticità.' },
    { id: 'LM-03', family: 'Logging & Monitoring', description: 'Conservazione sicura e immutabile dei log di audit per almeno 12 mesi con sincronizzazione oraria NTP.', score: 3, note: 'Retention impostata a 90 giorni su alcune sorgenti applicative anziché 12 mesi.' },
    { id: 'LM-04', family: 'Logging & Monitoring', description: 'Protezione contro la manomissione o cancellazione dei log da parte di utenti privilegiati.', score: null, note: '' },

    // 12. Business Continuity (BC) -> [1, 6, null, null]
    { id: 'BC-01', family: 'Business Continuity', description: 'Piano di Business Continuity (BCP) e Disaster Recovery (DRP) con obiettivi RTO e RPO formalmente definiti.', score: 6, note: 'BCP e DRP completi con RTO < 4h e RPO < 1h allineati ai requisiti contrattuali.' },
    { id: 'BC-02', family: 'Business Continuity', description: 'Backup automatici giornalieri su siti geograficamente separati con copie immutabili (air-gapped / WORM).', score: 1, note: 'Backup attivi, ma privi di immutabilità WORM e test di restore non documentati.' },
    { id: 'BC-03', family: 'Business Continuity', description: 'Esecuzione semestrale di test di ripristino (Disaster Recovery Drill) con verifica dell’integrità dei dati.', score: null, note: '' },
    { id: 'BC-04', family: 'Business Continuity', description: 'Ridondanza dei servizi critici su più Availability Zone per garantire la resilienza operativa.', score: null, note: '' },

    // 13. Endpoint Security (ES) -> [4, 6, null, null]
    { id: 'ES-01', family: 'Endpoint Security', description: 'Protezione avanzata degli endpoint (EDR) attiva su tutte le postazioni di lavoro e sui server gestiti.', score: 6, note: 'Agente EDR distribuito sul 100% degli endpoint aziendali con isolamento automatico.' },
    { id: 'ES-02', family: 'Endpoint Security', description: 'Crittografia completa del disco (Full Disk Encryption) e blocco automatico dello schermo per inattività.', score: 4, note: 'BitLocker/FileVault attivo sui laptop; da completare la verifica su alcune workstation linux.' },
    { id: 'ES-03', family: 'Endpoint Security', description: 'Gestione centralizzata dei dispositivi mobili (MDM) con capacità di cancellazione remota (Remote Wipe).', score: null, note: '' },
    { id: 'ES-04', family: 'Endpoint Security', description: 'Restrizione sull’uso di supporti rimovibili USB e controllo dell’installazione di software non autorizzato.', score: null, note: '' },

    // 14. Governance & Risk Mgmt (GR) -> [2, 6, null, null]
    { id: 'GR-01', family: 'Governance & Risk Mgmt', description: 'Politica di sicurezza delle informazioni approvata dal Top Management e riesaminata almeno annualmente.', score: 6, note: 'Policy ISMS approvata dal CdA e pubblicata nella intranet aziendale.' },
    { id: 'GR-02', family: 'Governance & Risk Mgmt', description: 'Processo formale di valutazione e trattamento dei rischi cyber con registro dei rischi aggiornato.', score: 2, note: 'Registro dei rischi non aggiornato agli ultimi cambiamenti architetturali del 2024.' },
    { id: 'GR-03', family: 'Governance & Risk Mgmt', description: 'Programma annuale di Security Awareness e simulazioni di phishing per tutti i dipendenti e collaboratori.', score: null, note: '' },
    { id: 'GR-04', family: 'Governance & Risk Mgmt', description: 'Definizione chiara dei ruoli di governance della sicurezza (CISO / DPO) e comitato periodico di sicurezza.', score: null, note: '' }
  ];

  // Metadati per le sezioni future (non simulate)
  const FUTURE_SECTIONS = {
    assessment: {
      title: 'Gestione Assessment',
      icon: 'security',
      description: 'Questa sezione consentirà in futuro di configurare nuovi assessment, gestire il profilo di più fornitori, pianificare le scadenze e assegnare gli auditor responsabili.'
    },
    findings: {
      title: 'Registro Rilievi',
      icon: 'warning',
      description: 'Questa sezione ospiterà in futuro il registro operativo dedicato alle Osservazioni e alle Opportunità di miglioramento, con piani di remediation, owner e scadenze.'
    },
    report: {
      title: 'Reportistica & Export',
      icon: 'description',
      description: 'Questa sezione permetterà in futuro di generare ed esportare il report esecutivo finale dell’assessment in formato PDF o Excel per il comitato rischi.'
    }
  };

  // Stato applicativo
  let controls = [];
  let currentView = 'dashboard';
  let storageAvailable = true;
  let toastTimer = null;

  // Filtri Checklist
  let filters = {
    search: '',
    family: 'all',
    status: 'all'
  };

  // =========================================================================
  // PERSISTENZA (LOCAL STORAGE)
  // =========================================================================

  function cloneDefaultControls() {
    return DEFAULT_CONTROLS.map((ctrl) => ({ ...ctrl }));
  }

  function loadControlsFromStorage() {
    const base = cloneDefaultControls();
    try {
      const testKey = '__cyberaudit_test__';
      window.localStorage.setItem(testKey, '1');
      window.localStorage.removeItem(testKey);
      storageAvailable = true;

      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        saveControlsToStorage(base);
        return base;
      }

      const saved = JSON.parse(raw);
      if (!Array.isArray(saved)) {
        return base;
      }

      const savedMap = new Map();
      saved.forEach((item) => {
        if (item && typeof item.id === 'string') {
          savedMap.set(item.id, item);
        }
      });

      return base.map((ctrl) => {
        const match = savedMap.get(ctrl.id);
        if (!match) return ctrl;

        const parsedScore =
          match.score === null || match.score === ''
            ? null
            : Number(match.score);
        const validScore =
          parsedScore !== null && Number.isInteger(parsedScore) && parsedScore >= 1 && parsedScore <= 6
            ? parsedScore
            : null;

        return {
          ...ctrl,
          score: validScore,
          note: typeof match.note === 'string' ? match.note : ctrl.note
        };
      });
    } catch (err) {
      storageAvailable = false;
      return base;
    }
  }

  function saveControlsToStorage(data) {
    if (!storageAvailable) return;
    try {
      const compact = data.map((c) => ({
        id: c.id,
        score: c.score,
        note: c.note
      }));
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(compact));
    } catch (err) {
      storageAvailable = false;
      updateStorageIndicator();
    }
  }

  function updateStorageIndicator() {
    const indicator = document.getElementById('storage-indicator');
    if (!indicator) return;
    if (storageAvailable) {
      indicator.innerHTML =
        '<span class="material-symbols-outlined text-[14px] text-primary">save</span>' +
        '<span>Salvataggio locale attivo</span>';
    } else {
      indicator.innerHTML =
        '<span class="material-symbols-outlined text-[14px] text-risk-medium">info</span>' +
        '<span>Solo sessione corrente (Local Storage non disponibile)</span>';
    }
  }

  // =========================================================================
  // LOGICHE DI SCORING E CALCOLO METRICHE
  // =========================================================================

  /**
   * Calcola automaticamente rilievo e priorità in base allo score:
   * - null: Non valutato (escluso da maturità e rilievi)
   * - 1 o 2: Osservazione, priorità High
   * - 3: Opportunità di miglioramento, priorità Medium
   * - 4: Opportunità di miglioramento, priorità Low
   * - 5 o 6: Nessun rilievo
   */
  function evaluateControl(score) {
    if (score === null || score === undefined) {
      return { finding: 'Non valutato', priority: null, isEvaluated: false };
    }
    if (score === 1 || score === 2) {
      return { finding: 'Osservazione', priority: 'High', isEvaluated: true };
    }
    if (score === 3) {
      return { finding: 'Opportunità di miglioramento', priority: 'Medium', isEvaluated: true };
    }
    if (score === 4) {
      return { finding: 'Opportunità di miglioramento', priority: 'Low', isEvaluated: true };
    }
    return { finding: 'Nessun rilievo', priority: null, isEvaluated: true };
  }

  /**
   * Soglie di maturità:
   * - Da 1 a meno di 3: Inadequate
   * - Da 3 a meno di 5: Partially Adequate
   * - Da 5 a 6: Adequate
   */
  function getMaturityLevel(avg) {
    if (avg === null || Number.isNaN(avg)) {
      return 'Non valutato';
    }
    if (avg < 3) {
      return 'Inadequate';
    }
    if (avg < 5) {
      return 'Partially Adequate';
    }
    return 'Adequate';
  }

  function getMaturityBadgeClasses(level) {
    if (level === 'Adequate') {
      return 'bg-risk-low-bg text-risk-low';
    }
    if (level === 'Partially Adequate') {
      return 'bg-primary-light text-primary-dark';
    }
    if (level === 'Inadequate') {
      return 'bg-risk-high-bg text-risk-high';
    }
    return 'bg-slate-100 text-ink-muted';
  }

  /**
   * Calcola tutte le metriche per famiglia e globali a partire dalla lista controlli.
   */
  function computeAssessmentMetrics(controlList) {
    const scoreDistribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };

    const familyMetrics = FAMILIES.map((family) => {
      const famControls = controlList.filter((c) => c.family === family.name);
      let evaluated = 0;
      let scoreSum = 0;
      let highCount = 0;
      let mediumCount = 0;
      let lowCount = 0;

      famControls.forEach((ctrl) => {
        const evalResult = evaluateControl(ctrl.score);
        if (evalResult.isEvaluated) {
          evaluated += 1;
          scoreSum += ctrl.score;
          scoreDistribution[ctrl.score] += 1;
          if (evalResult.priority === 'High') highCount += 1;
          if (evalResult.priority === 'Medium') mediumCount += 1;
          if (evalResult.priority === 'Low') lowCount += 1;
        }
      });

      const total = famControls.length;
      const progressPct = total > 0 ? Math.round((evaluated / total) * 100) : 0;
      const maturity = evaluated > 0 ? scoreSum / evaluated : null;
      const maturityLevel = getMaturityLevel(maturity);

      return {
        ...family,
        total,
        evaluated,
        progressPct,
        maturity,
        maturityLevel,
        highCount,
        mediumCount,
        lowCount
      };
    });

    const totalControls = controlList.length;
    const evaluatedControls = familyMetrics.reduce((acc, f) => acc + f.evaluated, 0);
    const unevaluatedControls = totalControls - evaluatedControls;
    const progressPct = totalControls > 0 ? Math.round((evaluatedControls / totalControls) * 100) : 0;

    // Maturità complessiva = media delle maturità delle famiglie con almeno un controllo valutato
    const evaluatedFamilies = familyMetrics.filter((f) => f.evaluated > 0 && f.maturity !== null);
    const overallMaturity =
      evaluatedFamilies.length > 0
        ? evaluatedFamilies.reduce((acc, f) => acc + f.maturity, 0) / evaluatedFamilies.length
        : null;
    const overallMaturityLevel = getMaturityLevel(overallMaturity);

    const highCount = familyMetrics.reduce((acc, f) => acc + f.highCount, 0);
    const mediumCount = familyMetrics.reduce((acc, f) => acc + f.mediumCount, 0);
    const lowCount = familyMetrics.reduce((acc, f) => acc + f.lowCount, 0);

    const observationsCount = highCount;
    const opportunitiesCount = mediumCount + lowCount;
    const totalFindings = highCount + mediumCount + lowCount;

    return {
      familyMetrics,
      totalControls,
      evaluatedControls,
      unevaluatedControls,
      progressPct,
      overallMaturity,
      overallMaturityLevel,
      observationsCount,
      opportunitiesCount,
      highCount,
      mediumCount,
      lowCount,
      totalFindings,
      scoreDistribution
    };
  }

  // =========================================================================
  // RENDER DASHBOARD DINAMICA
  // =========================================================================

  function renderDashboard(metrics) {
    // Header status badge
    const headerBadge = document.getElementById('header-status-badge');
    const headerStatusText = document.getElementById('header-status-text');
    if (headerBadge && headerStatusText) {
      if (metrics.evaluatedControls === 0) {
        headerBadge.className = 'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-ink-muted';
        headerBadge.innerHTML = '<span class="w-2 h-2 rounded-full bg-slate-400"></span><span id="header-status-text">Da Avviare</span>';
      } else if (metrics.evaluatedControls === metrics.totalControls) {
        headerBadge.className = 'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-risk-low-bg text-risk-low';
        headerBadge.innerHTML = '<span class="w-2 h-2 rounded-full bg-risk-low"></span><span id="header-status-text">Completato</span>';
      } else {
        headerBadge.className = 'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-primary-light text-primary-dark';
        headerBadge.innerHTML = '<span class="w-2 h-2 rounded-full bg-primary animate-pulse"></span><span id="header-status-text">In Valutazione</span>';
      }
    }

    // KPI 1: Maturità Complessiva
    const kpiMaturity = document.getElementById('kpi-maturity');
    const kpiMaturityBadge = document.getElementById('kpi-maturity-badge');
    kpiMaturity.textContent = metrics.overallMaturity !== null ? metrics.overallMaturity.toFixed(1) : '—';
    kpiMaturityBadge.textContent = metrics.overallMaturityLevel;
    kpiMaturityBadge.className =
      'inline-flex items-center px-2.5 py-0.5 rounded text-xs font-semibold ' +
      getMaturityBadgeClasses(metrics.overallMaturityLevel);

    // KPI 2: Avanzamento Assessment
    document.getElementById('kpi-progress-pct').textContent = `${metrics.progressPct}%`;
    document.getElementById('kpi-progress-count').textContent = `(${metrics.evaluatedControls} / ${metrics.totalControls} Controlli)`;
    document.getElementById('kpi-progress-bar').style.width = `${metrics.progressPct}%`;

    // KPI 3 & 4: Osservazioni & Opportunità di Miglioramento
    document.getElementById('kpi-observations').textContent = String(metrics.observationsCount);
    document.getElementById('kpi-opportunities').textContent = String(metrics.opportunitiesCount);

    // Distribuzione delle Priorità
    renderPriorityDistribution(metrics);

    // Grafico Radar 14 Famiglie
    renderRadarChart(metrics.familyMetrics);

    // Grafico a Barre Score 1..6
    renderScoreBarChart(metrics);

    // Tabella riepilogativa per Famiglia
    renderFamilySummaryTable(metrics);
  }

  function renderPriorityDistribution(metrics) {
    const { highCount, mediumCount, lowCount, totalFindings } = metrics;

    const subtitle = document.getElementById('priority-subtitle');
    subtitle.textContent =
      totalFindings > 0
        ? `Ripartizione della severità sui ${totalFindings} rilievi complessivi`
        : 'Nessun rilievo rilevato sui controlli attualmente valutati';

    document.getElementById('priority-high-count').textContent = String(highCount);
    document.getElementById('priority-medium-count').textContent = String(mediumCount);
    document.getElementById('priority-low-count').textContent = String(lowCount);

    const highPct = totalFindings > 0 ? (highCount / totalFindings) * 100 : 0;
    const mediumPct = totalFindings > 0 ? (mediumCount / totalFindings) * 100 : 0;
    const lowPct = totalFindings > 0 ? (lowCount / totalFindings) * 100 : 0;

    const barHigh = document.getElementById('priority-bar-high');
    const barMed = document.getElementById('priority-bar-medium');
    const barLow = document.getElementById('priority-bar-low');

    barHigh.style.width = `${highPct.toFixed(1)}%`;
    barMed.style.width = `${mediumPct.toFixed(1)}%`;
    barLow.style.width = `${lowPct.toFixed(1)}%`;

    barHigh.title = `High: ${highCount} (${highPct.toFixed(1)}%)`;
    barMed.title = `Medium: ${mediumCount} (${mediumPct.toFixed(1)}%)`;
    barLow.title = `Low: ${lowCount} (${lowPct.toFixed(1)}%)`;

    // Arrotondamento estetico alle estremità visibili della barra
    barHigh.className = 'h-full bg-risk-high transition-all duration-300 ' + (highCount > 0 ? 'rounded-l' : '');
    barLow.className = 'h-full bg-risk-low transition-all duration-300 ' + (lowCount > 0 ? 'rounded-r' : '');

    document.getElementById('priority-high-legend').innerHTML =
      `High: <strong>${highPct.toFixed(1)}%</strong> (${highCount} ${highCount === 1 ? 'rilievo' : 'rilievi'})`;
    document.getElementById('priority-medium-legend').innerHTML =
      `Medium: <strong>${mediumPct.toFixed(1)}%</strong> (${mediumCount} ${mediumCount === 1 ? 'rilievo' : 'rilievi'})`;
    document.getElementById('priority-low-legend').innerHTML =
      `Low: <strong>${lowPct.toFixed(1)}%</strong> (${lowCount} ${lowCount === 1 ? 'rilievo' : 'rilievi'})`;
  }

  function renderRadarChart(familyMetrics) {
    const svg = document.getElementById('radar-svg');
    if (!svg) return;

    const svgNS = 'http://www.w3.org/2000/svg';
    const cx = 290;
    const cy = 210;
    const count = familyMetrics.length;
    const stepRadius = 19; // 6 livelli * 19 = 114px raggio massimo, lascia ampio margine per tutte le etichette
    const labelRadius = 132;

    svg.innerHTML = '';

    function createSvgEl(tag, attrs) {
      const el = document.createElementNS(svgNS, tag);
      Object.entries(attrs).forEach(([key, val]) => {
        el.setAttribute(key, String(val));
      });
      return el;
    }

    // 1. Griglia esagonale/poligonale 1..6
    for (let level = 1; level <= 6; level += 1) {
      const r = level * stepRadius;
      const points = [];
      for (let i = 0; i < count; i += 1) {
        const angle = -Math.PI / 2 + (i * 2 * Math.PI) / count;
        const x = cx + r * Math.cos(angle);
        const y = cy + r * Math.sin(angle);
        points.push(`${x.toFixed(1)},${y.toFixed(1)}`);
      }
      svg.appendChild(
        createSvgEl('polygon', {
          fill: 'none',
          points: points.join(' '),
          stroke: level === 6 ? '#CBD5E1' : '#E2E8F0',
          'stroke-width': level === 6 ? '1.25' : '1'
        })
      );
    }

    // 2. Assi radiali
    for (let i = 0; i < count; i += 1) {
      const angle = -Math.PI / 2 + (i * 2 * Math.PI) / count;
      const x2 = cx + 6 * stepRadius * Math.cos(angle);
      const y2 = cy + 6 * stepRadius * Math.sin(angle);
      svg.appendChild(
        createSvgEl('line', {
          x1: cx,
          y1: cy,
          x2: x2.toFixed(1),
          y2: y2.toFixed(1),
          stroke: '#E2E8F0',
          'stroke-width': '1'
        })
      );
    }

    // 3. Numeri della scala 1..6 sull'asse superiore
    for (let level = 1; level <= 6; level += 1) {
      const label = createSvgEl('text', {
        x: cx + 4,
        y: cy - level * stepRadius - 2,
        fill: '#94A3B8',
        'font-family': 'Inter, sans-serif',
        'font-size': '9',
        'font-weight': '500'
      });
      label.textContent = String(level);
      svg.appendChild(label);
    }

    // 4. Poligono dei valori rilevati (colore primario #2563EB)
    const anyEvaluated = familyMetrics.some((f) => f.maturity !== null);
    if (anyEvaluated) {
      const dataPoints = [];
      const vertexCoords = [];

      familyMetrics.forEach((fam, i) => {
        const angle = -Math.PI / 2 + (i * 2 * Math.PI) / count;
        const val = fam.maturity !== null ? fam.maturity : 0;
        const r = val * stepRadius;
        const x = cx + r * Math.cos(angle);
        const y = cy + r * Math.sin(angle);
        dataPoints.push(`${x.toFixed(1)},${y.toFixed(1)}`);
        if (fam.maturity !== null) {
          vertexCoords.push({ x, y, fam });
        }
      });

      svg.appendChild(
        createSvgEl('polygon', {
          fill: 'rgba(37, 99, 235, 0.15)',
          points: dataPoints.join(' '),
          stroke: '#2563EB',
          'stroke-linejoin': 'round',
          'stroke-width': '2'
        })
      );

      vertexCoords.forEach(({ x, y }) => {
        svg.appendChild(
          createSvgEl('circle', {
            cx: x.toFixed(1),
            cy: y.toFixed(1),
            r: '3.5',
            fill: '#2563EB',
            stroke: '#FFFFFF',
            'stroke-width': '1.5'
          })
        );
      });
    } else {
      // Caso 0 controlli valutati: indicatore centrale pulito senza errori
      svg.appendChild(
        createSvgEl('circle', {
          cx,
          cy,
          r: '4',
          fill: '#94A3B8'
        })
      );
    }

    // 5. Etichette delle 14 famiglie (posizionate con ancoraggio adattivo per restare sempre dentro i bordi)
    familyMetrics.forEach((fam, i) => {
      const angle = -Math.PI / 2 + (i * 2 * Math.PI) / count;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);

      let anchor = 'middle';
      if (cos > 0.15) anchor = 'start';
      else if (cos < -0.15) anchor = 'end';

      const extraY = sin > 0.7 ? 10 : sin < -0.7 ? -4 : 4;
      const lx = cx + labelRadius * cos;
      const ly = cy + labelRadius * sin + extraY;

      const scoreText = fam.maturity !== null ? fam.maturity.toFixed(1) : '—';
      const labelEl = createSvgEl('text', {
        x: lx.toFixed(1),
        y: ly.toFixed(1),
        fill: fam.maturity !== null ? '#0F172A' : '#64748B',
        'font-family': 'Inter, sans-serif',
        'font-size': '10.5',
        'font-weight': '600',
        'text-anchor': anchor
      });
      labelEl.textContent = `${fam.shortName} (${scoreText})`;
      svg.appendChild(labelEl);
    });
  }

  function renderScoreBarChart(metrics) {
    const { scoreDistribution, evaluatedControls } = metrics;
    const counts = [1, 2, 3, 4, 5, 6].map((s) => scoreDistribution[s] || 0);
    const maxCount = Math.max(...counts, 0);

    document.getElementById('score-chart-subtitle').textContent =
      `Conteggio controlli per punteggio registrato (Base: ${evaluatedControls} valutati)`;
    document.getElementById('score-chart-total').textContent = `Totale: ${evaluatedControls}`;

    const container = document.getElementById('score-bars-container');
    container.innerHTML = '';

    // Trova il punteggio più frequente per evidenziarlo se > 0
    const peakCount = maxCount > 0 ? maxCount : -1;

    const barOpacities = {
      1: 'bg-primary/40',
      2: 'bg-primary/50',
      3: 'bg-primary/65',
      4: 'bg-primary/55',
      5: 'bg-primary/85',
      6: 'bg-primary'
    };

    [1, 2, 3, 4, 5, 6].forEach((score) => {
      const count = scoreDistribution[score] || 0;
      const heightPct = maxCount > 0 ? Math.round((count / maxCount) * 84) : 0;
      const isPeak = count === peakCount && count > 0;

      const col = document.createElement('div');
      col.className = 'flex-1 flex flex-col items-center h-full justify-end group';

      const countSpan = document.createElement('span');
      countSpan.className =
        'text-xs font-bold mb-1.5 tabular-nums ' +
        (isPeak ? 'text-primary' : count > 0 ? 'text-ink' : 'text-ink-muted');
      countSpan.textContent = String(count);

      const bar = document.createElement('div');
      bar.className =
        'w-full max-w-[42px] rounded-t transition-all duration-300 ' +
        (count === 0
          ? 'bg-slate-200'
          : isPeak
          ? 'bg-primary shadow-sm hover:brightness-110'
          : `${barOpacities[score]} hover:bg-primary`);
      bar.style.height = count > 0 ? `${Math.max(heightPct, 6)}%` : '2px';
      bar.title = `Score ${score}: ${count} ${count === 1 ? 'controllo' : 'controlli'}`;

      const labelWrap = document.createElement('div');
      labelWrap.className = 'mt-2 text-center';
      const labelSpan = document.createElement('span');
      labelSpan.className =
        'text-xs block ' + (isPeak ? 'font-bold text-primary' : 'font-semibold text-ink');
      labelSpan.textContent = `Score ${score}`;
      labelWrap.appendChild(labelSpan);

      col.appendChild(countSpan);
      col.appendChild(bar);
      col.appendChild(labelWrap);
      container.appendChild(col);
    });

    const footer = document.getElementById('score-chart-footer');
    if (evaluatedControls > 0) {
      footer.textContent = `Distribuzione dei punteggi registrati (${counts.join(' + ')} = ${evaluatedControls} controlli)`;
    } else {
      footer.textContent = 'Nessun controllo valutato al momento (0 controlli)';
    }
  }

  function renderFamilySummaryTable(metrics) {
    const tbody = document.getElementById('family-summary-tbody');
    const tfoot = document.getElementById('family-summary-tfoot');
    tbody.innerHTML = '';

    metrics.familyMetrics.forEach((fam) => {
      const tr = document.createElement('tr');
      tr.className = 'hover:bg-slate-50/70 transition-colors';

      const avgDisplay = fam.maturity !== null ? fam.maturity.toFixed(1) : '—';
      const maturityBadgeClass = getMaturityBadgeClasses(fam.maturityLevel);

      const highCell =
        fam.highCount > 0
          ? `<span class="inline-flex items-center justify-center min-w-[24px] px-1.5 py-0.5 rounded text-xs font-bold bg-risk-high-bg text-risk-high">${fam.highCount}</span>`
          : '<span class="text-ink-muted text-xs">—</span>';

      const mediumCell =
        fam.mediumCount > 0
          ? `<span class="inline-flex items-center justify-center min-w-[24px] px-1.5 py-0.5 rounded text-xs font-bold bg-risk-medium-bg text-risk-medium">${fam.mediumCount}</span>`
          : '<span class="text-ink-muted text-xs">—</span>';

      const lowCell =
        fam.lowCount > 0
          ? `<span class="inline-flex items-center justify-center min-w-[24px] px-1.5 py-0.5 rounded text-xs font-bold bg-risk-low-bg text-risk-low">${fam.lowCount}</span>`
          : '<span class="text-ink-muted text-xs">—</span>';

      tr.innerHTML = `
        <td class="py-3.5 px-6 font-medium text-ink">${escapeHtml(fam.name)}</td>
        <td class="py-3.5 px-4 text-center text-ink-muted">${fam.total}</td>
        <td class="py-3.5 px-4 text-center font-semibold text-ink">${fam.evaluated}</td>
        <td class="py-3.5 px-4">
          <div class="flex items-center gap-2">
            <div class="w-16 bg-slate-100 h-2 rounded-full overflow-hidden">
              <div class="bg-primary h-full rounded-full transition-all duration-300" style="width: ${fam.progressPct}%;"></div>
            </div>
            <span class="text-xs font-semibold text-ink">${fam.progressPct}%</span>
          </div>
        </td>
        <td class="py-3.5 px-4 text-center font-bold text-ink">${avgDisplay}</td>
        <td class="py-3.5 px-4">
          <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${maturityBadgeClass}">${escapeHtml(fam.maturityLevel)}</span>
        </td>
        <td class="py-3.5 px-4 text-center">${highCell}</td>
        <td class="py-3.5 px-4 text-center">${mediumCell}</td>
        <td class="py-3.5 px-4 text-center">${lowCell}</td>
      `;
      tbody.appendChild(tr);
    });

    const overallAvgDisplay = metrics.overallMaturity !== null ? metrics.overallMaturity.toFixed(1) : '—';
    tfoot.innerHTML = `
      <tr class="bg-slate-50/90 font-semibold text-xs border-t-2 border-borderline tabular-nums">
        <td class="py-3.5 px-6 text-ink">Totale Complessivo</td>
        <td class="py-3.5 px-4 text-center text-ink">${metrics.totalControls}</td>
        <td class="py-3.5 px-4 text-center text-primary">${metrics.evaluatedControls}</td>
        <td class="py-3.5 px-4 text-ink">${metrics.progressPct}%</td>
        <td class="py-3.5 px-4 text-center text-ink">${overallAvgDisplay}</td>
        <td class="py-3.5 px-4 text-ink-muted">${escapeHtml(metrics.overallMaturityLevel)}</td>
        <td class="py-3.5 px-4 text-center text-risk-high font-bold">${metrics.highCount} High</td>
        <td class="py-3.5 px-4 text-center text-risk-medium font-bold">${metrics.mediumCount} Medium</td>
        <td class="py-3.5 px-4 text-center text-risk-low font-bold">${metrics.lowCount} Low</td>
      </tr>
    `;
  }

  // =========================================================================
  // RENDER CHECKLIST CONTROLLI
  // =========================================================================

  function populateFamilyFilterDropdown() {
    const select = document.getElementById('checklist-family-filter');
    if (!select) return;
    FAMILIES.forEach((fam) => {
      const opt = document.createElement('option');
      opt.value = fam.name;
      opt.textContent = fam.name;
      select.appendChild(opt);
    });
  }

  function getFilteredControls() {
    const query = filters.search.trim().toLowerCase();
    return controls.filter((ctrl) => {
      if (filters.family !== 'all' && ctrl.family !== filters.family) {
        return false;
      }
      if (filters.status === 'evaluated' && ctrl.score === null) {
        return false;
      }
      if (filters.status === 'unevaluated' && ctrl.score !== null) {
        return false;
      }
      if (filters.status === 'findings' && (ctrl.score === null || ctrl.score >= 5)) {
        return false;
      }
      if (query) {
        const hay = `${ctrl.id} ${ctrl.family} ${ctrl.description} ${ctrl.note}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }

  function buildFindingBadgeHtml(evalResult) {
    if (!evalResult.isEvaluated) {
      return '<span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-ink-muted">Non valutato</span>';
    }
    if (evalResult.finding === 'Osservazione') {
      return '<span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-risk-high-bg text-risk-high">Osservazione</span>';
    }
    if (evalResult.finding === 'Opportunità di miglioramento') {
      const style =
        evalResult.priority === 'Medium'
          ? 'bg-risk-medium-bg text-risk-medium'
          : 'bg-risk-low-bg text-risk-low';
      return `<span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold ${style}">Opportunità di miglioramento</span>`;
    }
    return '<span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-ink">Nessun rilievo</span>';
  }

  function buildPriorityBadgeHtml(evalResult) {
    if (!evalResult.priority) {
      return '<span class="text-xs text-ink-muted">—</span>';
    }
    if (evalResult.priority === 'High') {
      return '<span class="inline-flex items-center justify-center min-w-[64px] px-2.5 py-0.5 rounded text-xs font-bold badge-priority-high">High</span>';
    }
    if (evalResult.priority === 'Medium') {
      return '<span class="inline-flex items-center justify-center min-w-[64px] px-2.5 py-0.5 rounded text-xs font-bold badge-priority-medium">Medium</span>';
    }
    return '<span class="inline-flex items-center justify-center min-w-[64px] px-2.5 py-0.5 rounded text-xs font-bold badge-priority-low">Low</span>';
  }

  function updateChecklistSummary(metrics, filteredCount) {
    document.getElementById('checklist-filtered-count').textContent = String(filteredCount);
    document.getElementById('checklist-evaluated-count').textContent = String(metrics.evaluatedControls);
    document.getElementById('checklist-unevaluated-count').textContent = String(metrics.unevaluatedControls);
    document.getElementById('checklist-progress-badge').textContent = `${metrics.progressPct}%`;
    document.getElementById('checklist-maturity-val').textContent =
      metrics.overallMaturity !== null ? `${metrics.overallMaturity.toFixed(1)} / 6.0` : '—';
  }

  function renderChecklist(metrics) {
    const filtered = getFilteredControls();
    updateChecklistSummary(metrics, filtered.length);

    const tbody = document.getElementById('checklist-tbody');
    const emptyState = document.getElementById('checklist-empty-state');
    tbody.innerHTML = '';

    if (filtered.length === 0) {
      emptyState.classList.remove('hidden');
      return;
    }
    emptyState.classList.add('hidden');

    filtered.forEach((ctrl) => {
      const evalResult = evaluateControl(ctrl.score);
      const tr = document.createElement('tr');
      tr.className = 'hover:bg-slate-50/70 transition-colors align-top';
      tr.dataset.controlId = ctrl.id;

      const scoreOptions = [
        { value: '', label: 'Non valutato' },
        { value: '1', label: '1 - Iniziale' },
        { value: '2', label: '2 - In sviluppo' },
        { value: '3', label: '3 - Definito' },
        { value: '4', label: '4 - Gestito' },
        { value: '5', label: '5 - Misurabile' },
        { value: '6', label: '6 - Ottimizzato' }
      ];

      const optionsHtml = scoreOptions
        .map((opt) => {
          const selected =
            (ctrl.score === null && opt.value === '') || String(ctrl.score) === opt.value
              ? 'selected'
              : '';
          return `<option value="${opt.value}" ${selected}>${opt.label}</option>`;
        })
        .join('');

      tr.innerHTML = `
        <td class="py-3.5 px-4">
          <span class="font-mono text-xs font-semibold px-2 py-1 rounded bg-slate-100 text-ink">${escapeHtml(ctrl.id)}</span>
        </td>
        <td class="py-3.5 px-4 text-xs font-semibold text-ink">${escapeHtml(ctrl.family)}</td>
        <td class="py-3.5 px-4 text-xs text-ink-body leading-relaxed">${escapeHtml(ctrl.description)}</td>
        <td class="py-3.5 px-4">
          <select class="score-select" aria-label="Score per ${escapeHtml(ctrl.id)}" data-action="score-change" data-id="${escapeHtml(ctrl.id)}">
            ${optionsHtml}
          </select>
        </td>
        <td class="py-3.5 px-4">
          <textarea class="audit-note-input" rows="2" placeholder="Inserisci note di audit..." aria-label="Audit Team Note per ${escapeHtml(ctrl.id)}" data-action="note-input" data-id="${escapeHtml(ctrl.id)}">${escapeHtml(ctrl.note)}</textarea>
        </td>
        <td class="py-3.5 px-4" data-role="finding-cell">${buildFindingBadgeHtml(evalResult)}</td>
        <td class="py-3.5 px-4 text-center" data-role="priority-cell">${buildPriorityBadgeHtml(evalResult)}</td>
      `;

      tbody.appendChild(tr);
    });
  }

  // =========================================================================
  // NAVIGAZIONE
  // =========================================================================

  function switchView(navKey) {
    currentView = navKey;

    const viewDashboard = document.getElementById('view-dashboard');
    const viewChecklist = document.getElementById('view-checklist');
    const viewFuture = document.getElementById('view-future');

    viewDashboard.classList.add('hidden');
    viewChecklist.classList.add('hidden');
    viewFuture.classList.add('hidden');

    if (navKey === 'dashboard') {
      viewDashboard.classList.remove('hidden');
    } else if (navKey === 'checklist') {
      viewChecklist.classList.remove('hidden');
    } else {
      const info = FUTURE_SECTIONS[navKey] || FUTURE_SECTIONS.assessment;
      document.getElementById('future-icon').textContent = info.icon;
      document.getElementById('future-title').textContent = info.title;
      document.getElementById('future-description').textContent = info.description;
      viewFuture.classList.remove('hidden');
    }

    // Aggiorna stato attivo nella sidebar
    document.querySelectorAll('.nav-item').forEach((link) => {
      const isActive = link.dataset.nav === navKey;
      if (isActive) {
        link.className =
          'nav-item flex items-center gap-3 px-3.5 py-2.5 rounded-lg bg-primary text-white font-medium text-sm transition-colors shadow-sm';
      } else {
        link.className =
          'nav-item flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 font-medium text-sm transition-colors';
      }
    });

    closeMobileSidebar();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openMobileSidebar() {
    const sidebar = document.getElementById('app-sidebar');
    const backdrop = document.getElementById('sidebar-backdrop');
    sidebar.classList.remove('-translate-x-full');
    backdrop.classList.remove('hidden');
  }

  function closeMobileSidebar() {
    const sidebar = document.getElementById('app-sidebar');
    const backdrop = document.getElementById('sidebar-backdrop');
    sidebar.classList.add('-translate-x-full');
    backdrop.classList.add('hidden');
  }

  // =========================================================================
  // AGGIORNAMENTO GLOBALE E EVENTI
  // =========================================================================

  function refreshAllViews() {
    const metrics = computeAssessmentMetrics(controls);
    renderDashboard(metrics);
    renderChecklist(metrics);
  }

  function handleScoreChange(controlId, rawValue, rowElement) {
    const ctrl = controls.find((c) => c.id === controlId);
    if (!ctrl) return;

    ctrl.score = rawValue === '' ? null : Number(rawValue);
    saveControlsToStorage(controls);

    const metrics = computeAssessmentMetrics(controls);
    renderDashboard(metrics);

    // Se non è attivo un filtro sullo stato, aggiorniamo solo le celle della riga per non perdere il focus
    if (filters.status === 'all') {
      const evalResult = evaluateControl(ctrl.score);
      const findingCell = rowElement.querySelector('[data-role="finding-cell"]');
      const priorityCell = rowElement.querySelector('[data-role="priority-cell"]');
      if (findingCell) findingCell.innerHTML = buildFindingBadgeHtml(evalResult);
      if (priorityCell) priorityCell.innerHTML = buildPriorityBadgeHtml(evalResult);
      updateChecklistSummary(metrics, getFilteredControls().length);
    } else {
      renderChecklist(metrics);
    }
  }

  function handleNoteInput(controlId, newNote) {
    const ctrl = controls.find((c) => c.id === controlId);
    if (!ctrl) return;
    ctrl.note = newNote;
    saveControlsToStorage(controls);
  }

  function showToast(message) {
    const toast = document.getElementById('toast-notification');
    const toastText = document.getElementById('toast-message');
    if (!toast || !toastText) return;

    toastText.textContent = message;
    toast.classList.remove('hidden');
    toast.classList.add('toast-visible');

    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.add('hidden');
      toast.classList.remove('toast-visible');
    }, 3000);
  }

  function openResetModal() {
    const modal = document.getElementById('reset-modal');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }

  function closeResetModal() {
    const modal = document.getElementById('reset-modal');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }

  function resetDemoData() {
    controls = cloneDefaultControls();
    saveControlsToStorage(controls);
    filters = { search: '', family: 'all', status: 'all' };
    document.getElementById('checklist-search').value = '';
    document.getElementById('checklist-family-filter').value = 'all';
    document.getElementById('checklist-status-filter').value = 'all';
    refreshAllViews();
    closeResetModal();
    showToast('Dati dimostrativi ripristinati con successo.');
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function bindEvents() {
    // Navigazione sidebar
    document.querySelectorAll('.nav-item').forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        switchView(link.dataset.nav);
      });
    });

    // Pulsanti rapidi tra Dashboard, Checklist e Sezioni Future
    document.getElementById('btn-go-checklist-from-dash').addEventListener('click', () => switchView('checklist'));
    document.getElementById('btn-go-dashboard-from-checklist').addEventListener('click', () => switchView('dashboard'));
    document.getElementById('btn-future-to-dashboard').addEventListener('click', () => switchView('dashboard'));
    document.getElementById('btn-future-to-checklist').addEventListener('click', () => switchView('checklist'));

    // Sidebar mobile
    document.getElementById('btn-open-sidebar').addEventListener('click', openMobileSidebar);
    document.getElementById('btn-close-sidebar').addEventListener('click', closeMobileSidebar);
    document.getElementById('sidebar-backdrop').addEventListener('click', closeMobileSidebar);

    // Filtri checklist
    document.getElementById('checklist-search').addEventListener('input', (e) => {
      filters.search = e.target.value;
      renderChecklist(computeAssessmentMetrics(controls));
    });

    document.getElementById('checklist-family-filter').addEventListener('change', (e) => {
      filters.family = e.target.value;
      renderChecklist(computeAssessmentMetrics(controls));
    });

    document.getElementById('checklist-status-filter').addEventListener('change', (e) => {
      filters.status = e.target.value;
      renderChecklist(computeAssessmentMetrics(controls));
    });

    document.getElementById('btn-clear-filters').addEventListener('click', () => {
      filters = { search: '', family: 'all', status: 'all' };
      document.getElementById('checklist-search').value = '';
      document.getElementById('checklist-family-filter').value = 'all';
      document.getElementById('checklist-status-filter').value = 'all';
      renderChecklist(computeAssessmentMetrics(controls));
    });

    // Delegazione eventi su tabella Checklist (score & note)
    const checklistBody = document.getElementById('checklist-tbody');
    checklistBody.addEventListener('change', (e) => {
      const target = e.target;
      if (target && target.dataset.action === 'score-change') {
        const row = target.closest('tr');
        handleScoreChange(target.dataset.id, target.value, row);
      }
    });

    checklistBody.addEventListener('input', (e) => {
      const target = e.target;
      if (target && target.dataset.action === 'note-input') {
        handleNoteInput(target.dataset.id, target.value);
      }
    });

    // Modal ripristino dati dimostrativi
    document.getElementById('btn-reset-demo').addEventListener('click', openResetModal);
    document.getElementById('btn-cancel-reset').addEventListener('click', closeResetModal);
    document.getElementById('btn-confirm-reset').addEventListener('click', resetDemoData);
    document.getElementById('reset-modal').addEventListener('click', (e) => {
      if (e.target.id === 'reset-modal') closeResetModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeResetModal();
    });
  }

  // =========================================================================
  // INIZIALIZZAZIONE
  // =========================================================================

  document.addEventListener('DOMContentLoaded', () => {
    controls = loadControlsFromStorage();
    updateStorageIndicator();
    populateFamilyFilterDropdown();
    bindEvents();
    refreshAllViews();
    switchView('dashboard');
  });
})();
