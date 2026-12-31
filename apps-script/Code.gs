// Google Apps Script: entrega o index.html que está dentro deste projeto.
// Não busca nada na internet, então não pede permissões extras ao Google.
//
// Como usar:
// 1. Crie um projeto em script.google.com.
// 2. Em Code.gs, cole este arquivo.
// 3. Clique em "+" ao lado de Arquivos → HTML, dê o nome "index" e cole o conteúdo
//    do index.html do repositório (substitui o que estiver lá).
// 4. Implantar → Nova implantação → App da Web → Executar como: Eu → Acesso: Qualquer pessoa.
// 5. Para atualizar o site: troque o conteúdo do arquivo index e clique em
//    Implantar → Gerenciar implantações → Editar → Nova versão → Implantar.

function doGet() {
  return HtmlService.createHtmlOutputFromFile('index')
    .setTitle('Rolador de Dados RPG')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
