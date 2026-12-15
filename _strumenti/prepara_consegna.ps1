# Prepara la cartella 00_CONSEGNA_PRONTA: i file da mandare alla prof, divisi per scadenza,
# e una versione Word (.docx) modificabile di ogni documento.
# Uso (PowerShell, dalla cartella ReWear_progetto):  powershell -ExecutionPolicy Bypass -File _strumenti\prepara_consegna.ps1
# Prima, se hai cambiato i testi: node _strumenti\documenti.js  e  bash _strumenti/stampa_pdf.sh
$ErrorActionPreference = 'Stop'
$R = Split-Path -Parent $PSScriptRoot
$C = Join-Path $R '00_CONSEGNA_PRONTA'
if (Test-Path $C) { Remove-Item $C -Recurse -Force }

# [cartella di destinazione, file sorgente (relativi a ReWear_progetto)]
$lista = @(
  @('1_ven-20-11_Descrizione_tema', '01_2026-11-20_descrizione_tema\ReWear_Descrizione_tema_ed_entita_candidate.pdf'),
  @('2_mer-25-11_Entita_e_attributi', '02_2026-11-25_entita_e_attributi\ReWear_Tabelle_entita_attributi.pdf'),
  @('3_ven-27-11_ER_versione_1', '03_2026-11-27_ER_v1\ReWear_ER_v1.pdf'),
  @('3_ven-27-11_ER_versione_1', '03_2026-11-27_ER_v1\ReWear_ER_v1.png'),
  @('3_ven-27-11_ER_versione_1', '03_2026-11-27_ER_v1\ReWear_ER_v1_spiegazione.pdf'),
  @('3_ven-27-11_ER_versione_1', '03_2026-11-27_ER_v1\ReWear_ER_v1.drawio'),
  @('Log_del_venerdi', '08_log_settimanale\Modello_log_del_venerdi.md'),
  @('4_ven-04-12_ER_definitivo_e_SQL', '04_2026-12-04_ER_definitivo_e_SQL\ReWear_ER_Definitivo.pdf'),
  @('4_ven-04-12_ER_definitivo_e_SQL', '04_2026-12-04_ER_definitivo_e_SQL\ReWear_ER_Definitivo.png'),
  @('4_ven-04-12_ER_definitivo_e_SQL', '04_2026-12-04_ER_definitivo_e_SQL\ReWear_ER_definitivo_e_schema_logico.pdf'),
  @('4_ven-04-12_ER_definitivo_e_SQL', '04_2026-12-04_ER_definitivo_e_SQL\rewear.sql'),
  @('4_ven-04-12_ER_definitivo_e_SQL', '04_2026-12-04_ER_definitivo_e_SQL\ReWear_ER_definitivo.erschema'),
  @('4_ven-04-12_ER_definitivo_e_SQL', '04_2026-12-04_ER_definitivo_e_SQL\ReWear_ER_definitivo.ers'),
  @('4_ven-04-12_ER_definitivo_e_SQL', '04_2026-12-04_ER_definitivo_e_SQL\ReWear_ER_Definitivo.drawio'),
  @('4_ven-04-12_ER_definitivo_e_SQL', '04_2026-12-04_ER_definitivo_e_SQL\ReWear_ER_Iniziale.drawio'),
  @('4_ven-04-12_ER_definitivo_e_SQL', '04_2026-12-04_ER_definitivo_e_SQL\ReWear_Modello_Logico.pdf'),
  @('6_gio-10-12_ore8_Prodotto_finale', '06_2026-12-10_consegna_finale\ReWear_Documento_finale.pdf'),
  @('6_gio-10-12_ore8_Prodotto_finale', '06_2026-12-10_consegna_finale\ReWear_Copione_video.pdf'),
  @('7_gio-ven-10-11-12_Presentazione', '07_2026-12-10_11_presentazione\ReWear_Presentazione_orale.pdf')
)
foreach ($v in $lista) {
  $d = Join-Path $C $v[0]; New-Item -ItemType Directory -Force $d | Out-Null
  Copy-Item (Join-Path $R $v[1]) $d
}

# link della consegna del 09/12 e del 10/12
$link = @"
ReWear - link da consegnare

App PWA (online):        https://h3do.github.io/rewear/
Repository GitHub:       https://github.com/h3do/rewear
Video tutorial (3-5 min): ________________________  (registralo seguendo ReWear_Copione_video.pdf, poi incolla qui il link condiviso)

Utenti di prova nell'app: giulia.m (venditrice) e marco_99 (acquirente). Non servono password.
"@
foreach ($d in @('5_mer-09-12_App_online_su_GitHub', '6_gio-10-12_ore8_Prodotto_finale')) {
  New-Item -ItemType Directory -Force (Join-Path $C $d) | Out-Null
  Set-Content -Path (Join-Path $C "$d\LINK_da_consegnare.txt") -Value $link -Encoding UTF8
}

# versioni Word modificabili dei documenti (convertite dall'HTML da cui sono stampati i PDF)
$M = Join-Path $C 'MODIFICABILI_Word'; New-Item -ItemType Directory -Force $M | Out-Null
$doc = @(
  @('01_descrizione', 'ReWear_Descrizione_tema_ed_entita_candidate'),
  @('02_entita_attributi', 'ReWear_Tabelle_entita_attributi'),
  @('03_er_v1', 'ReWear_ER_v1_spiegazione'),
  @('04_er_definitivo_logico', 'ReWear_ER_definitivo_e_schema_logico'),
  @('06_documento_finale', 'ReWear_Documento_finale'),
  @('06_copione_video', 'ReWear_Copione_video'),
  @('07_presentazione', 'ReWear_Presentazione_orale'),
  @('08_modello_logico', 'ReWear_Modello_Logico')
)
# ogni documento viene convertito in un job separato (dal processo principale Word si blocca all'apertura dell'HTML)
$converti = {
  param($src, $out)
  $word = New-Object -ComObject Word.Application
  $word.Visible = $false; $word.DisplayAlerts = 0
  try {
    $d = $word.Documents.Open($src, $false, $true)
    # le immagini dell'HTML sono collegate (tipo 4): le incorporo nel .docx così il file funziona anche da solo
    for ($i = 1; $i -le $d.InlineShapes.Count; $i++) {
      $s = $d.InlineShapes.Item($i)
      if ($s.Type -eq 4) { $s.LinkFormat.SavePictureWithDocument = $true; $s.LinkFormat.BreakLink() }
    }
    $d.SaveAs2($out, 16)   # 16 = .docx
    $d.Close([ref]$false)
    'ok'
  } catch { 'errore: ' + $_.Exception.Message } finally { $word.Quit([ref]0) }
}
foreach ($x in $doc) {
  $src = Join-Path $R "_strumenti\doc_html\$($x[0]).html"
  $out = Join-Path $M "$($x[1]).docx"
  $j = Start-Job -ScriptBlock $converti -ArgumentList $src, $out
  if (Wait-Job $j -Timeout 120) { Write-Output "$(Receive-Job $j)  MODIFICABILI_Word\$($x[1]).docx" }
  else { Stop-Job $j; Write-Output "TEMPO SCADUTO  MODIFICABILI_Word\$($x[1]).docx" }
  Remove-Job $j -Force
}

Copy-Item (Join-Path $PSScriptRoot 'LEGGIMI_consegna.md') (Join-Path $C 'LEGGIMI.md')
Write-Output "Cartella pronta: $C"
