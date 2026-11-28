# Desafio 02 — Projeto de Software

## Introdução

O segundo desafio propõe implementar um Front-End capaz de se comunicar com a API da empresa, especificamente nas funcionalidades de listar leads (`GET`) e cadastrar leads (`POST`).

## Tecnologias

React, Vite, TypeScript e Node.js (para execução do ambiente TypeScript).

## Funcionalidades

### Listar Leads (GET)

O usuário possui três opções de filtro por status: **"Novo"**, **"Em contato"** e **"Convertido"**. Caso escolha uma dessas opções, serão retornados apenas os leads com o status selecionado; caso deixe a caixa de seleção vazia, todos os leads serão listados, independentemente do status. Os dados retornados pela API são exibidos em formato de tabela.

### Cadastrar Leads (POST)

O usuário deve preencher os dados de cada campo do lead e clicar no botão **Cadastrar**. Caso existam campos vazios ou fora do formato esperado, será exibido um aviso na tela. Com todos os campos válidos, a requisição é enviada para a API: se os dados forem aceitos, é exibida uma mensagem de sucesso com o código `200`; caso contrário, é exibido o código do erro retornado pela API junto com a respectiva mensagem.

## Como Executar o Projeto

1. Baixe o projeto do repositório;
2. Abra o terminal na pasta `rabbitech-api` e execute o comando `npm start` para iniciar o servidor da API;
3. Abra outro terminal na pasta `rabbitech-frontend` e execute `npm run dev` para gerar a URL local do projeto;
4. Abra o navegador de sua preferência, acesse a URL exibida no terminal e teste as funcionalidades do sistema.

## Decisões Técnicas

A UI (Interface do Usuário) conta com uma barra lateral onde é possível escolher qual seção acessar; ao selecionar uma opção, a página atual é desmontada e a nova é renderizada. A paleta de cores utiliza `#0e0f16` e `#f8f7f7` para manter o visual simples e limpo.

Para evitar que resultados de consultas anteriores sobreponham uma nova busca, sempre que a função `executeFetch()` é chamada, ela cancela a requisição anterior em andamento, define os novos parâmetros, limpa os resultados exibidos anteriormente, aguarda a nova resposta da API e, por fim, renderiza os dados atualizados na tela.

## Uso de IA

Foi utilizada a IA Gemini em conjunto com a IDE AntiGravity para desenvolver a UI (Interface do Usuário) e a lógica de requisições para a API de testes. Durante a revisão, foi ajustado o tratamento da resposta da API, pois a rota da requisição estava sendo exibida indevidamente na tela.
