// Google Apps Script: entrega o index.html direto do GitHub.
// Assim, cada alteração no repositório aparece no link do Google sem colar o código de novo.
//
// Como usar:
// 1. No script.google.com, crie um projeto novo e cole este arquivo em Code.gs.
// 2. Implantar → Nova implantação → Tipo: App da Web → Executar como: Eu → Acesso: Qualquer pessoa.
// 3. Para atualizar o site, basta mudar o repositório: não precisa reimplantar.
//    (Reimplante só se mudar este arquivo.)

const RAW_URL = 'https://raw.githubusercontent.com/ClaudioHeinen/dice-roll-rpglike/main/index.html';

function doGet() {
  const res = UrlFetchApp.fetch(RAW_URL, { muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) {
    return HtmlService.createHtmlOutput('<p>Não foi possível carregar o app agora. Tente de novo em alguns minutos.</p>');
  }
  return HtmlService.createHtmlOutput(res.getContentText())
    .setTitle('Rolador de Dados RPG')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
