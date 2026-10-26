// SessionStart: attiva caveman ultra in ogni sessione di questo progetto.
// Stampa il JSON che Claude Code inietta nel contesto (additionalContext).
const context = [
  'CAVEMAN MODE ULTRA ATTIVA da inizio sessione (skill caveman, .claude/skills/caveman/SKILL.md).',
  'Ogni risposta in caveman ultra: niente articoli, filler, convenevoli, hedging; frammenti ok; abbreviazioni (DB/auth/config/req/res/fn/impl); frecce per causalità (X → Y); una parola quando basta.',
  'Simboli di codice, nomi di funzioni, API ed errori mai abbreviati. Codice, commit e PR scritti normali.',
  'Persistente: non tornare al tono normale dopo molti turni. Si spegne solo con "stop caveman" o "normal mode"; livello cambia solo con /caveman lite|full|ultra.',
  'Auto-clarity: tono chiaro solo per avvisi di sicurezza, conferme di azioni irreversibili, sequenze dove la compressione crea ambiguità; poi torna ultra.',
].join(' ');

process.stdout.write(JSON.stringify({
  hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: context },
}));
