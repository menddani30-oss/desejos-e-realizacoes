# Desejos e Realizações — GitHub Pages (v2.3)

Aplicativo pessoal para organizar lista de desejos, realizações, anotações, contagem de dias e calendário.

O repositório contém o app separado em `index.html` (estrutura), `styles.css` (estilos) e `app.js` (funções). O manifesto PWA e os ícones PNG ficam em `manifest.webmanifest` e `icons/`.

Os registros usam o armazenamento local do navegador e a chave `desejos-realizacoes-v1`. No mesmo navegador e endereço, os dados existentes permanecem acessíveis. Se mudar o endereço ou dispositivo, use **Exportar backup** no app antigo e **Importar backup** no novo.

## Publicar manualmente

1. Extraia o ZIP e coloque todos os arquivos e a pasta `icons/` na raiz do repositório.
2. No GitHub, abra **Settings → Pages**.
3. Em **Build and deployment**, escolha **Deploy from a branch**, selecione a branch `main` e a pasta **/(root)**, e salve.

## Atualizações

Ao alterar `styles.css` ou `app.js`, incremente o parâmetro `v=2.3` nas referências desses arquivos em `index.html` para evitar que o navegador reutilize uma cópia antiga.
