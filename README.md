# Desejos e Realizações — GitHub Pages (v2.5)

Aplicativo pessoal para organizar desejos, realizações, anotações, contagens e calendário.

## Antes de atualizar

Exporte um backup no aplicativo atual. Extraia o ZIP e envie todos os arquivos e a pasta `icons` para a raiz do repositório, substituindo os arquivos com o mesmo nome. No GitHub Pages, use a branch `main` e a pasta `/(root)`.

## Instalar no Android

Após a publicação, abra o endereço HTTPS do site no Chrome do Android. Toque em **Instalar aplicativo**. Quando o Chrome disponibilizar a janela de instalação, confirme nela. Caso a janela não apareça, o botão mostra as instruções para usar **⋮ → Instalar app** ou **Adicionar à tela inicial**. A disponibilidade da instalação depende do navegador e do aparelho.

Se a página antiga ainda aparecer, aguarde a publicação e recarregue a página; pode ser necessário abrir e recarregar novamente para receber o novo service worker. Não apague os dados de navegação para forçar a atualização: os registros são guardados no navegador.

Os registros usam a chave `desejos-realizacoes-v1` no armazenamento local. No mesmo navegador e endereço, os dados existentes permanecem acessíveis. Se mudar o endereço ou dispositivo, use **Exportar backup** no app antigo e **Importar backup** no novo.

## Arquivos

`index.html` contém a estrutura; `styles.css`, os estilos; `app.js`, as funções; `manifest.webmanifest` e `icons/`, os dados e ícones da instalação; e `sw.js`, o cache offline. Ao alterar CSS ou JS, atualize o parâmetro de versão das referências em `index.html` e no `sw.js`, e o nome do cache no `sw.js`.
