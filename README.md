# Desafio 02 Projeto de Software

## Introdução
  O segundo desafio propõem implementar um Front-End no qual ele seja capaz de se comunicar com a api da empresa,
  em especifico as funcionalidades de listar uma lead(GET), e de cadastrar uma lead(POST).

## Tecnologias
  React, Vite, TypeScript, Node(para execução do typescript)

## Funcionalidade
### Listar Leads(GET)
  O usuario possui tres opções de listagens, "Novo", "Em contato" e "Convertido", caso o usuario opte por escolher
  qualquer uma das opções sera retornado apenas as leads com esse status, caso o usuario nao opte por nenhuma lead
  e deixe a caixa de seleção vazia sera retornado todos os usuarios independente do status dele, e os dados que
  a api retorna para o usuario ficara representado no formato de uma tabela.
  
### Cadastrar Leads(Post)
  Em desenvolvimento.

## Como Executar o Projeto?
  1. Baixar o Projeto do Repositorio.
  2. Abrir o terminal com o caminho da pastar "rabbitech-api", e executar o comando "npm start" para rodar o servidor da api;
  3. Abrir o terminal com o caminho da pastar "rabbitech-frontend", e executar o comando "npm run dev" ele ira retornar a url para rodar o projeto;
  4. Abra o navegador de sua preferencia e coloque a url do passo anterior, em seguida so testar todas as funcionalidades que o sistema oferece.

## Uso de IA
  Foi utilizado a IA Gemini junto com a IDE AntiGravity para desenvolver a UI(Interface do usuario), e a logica de fazer uma requisição
  a api de testes.
