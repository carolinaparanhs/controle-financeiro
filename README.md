# Controle Financeiro

## Sobre o projeto

Este projeto foi desenvolvido para a disciplina de programação e tem como objetivo criar um sistema simples para controlar despesas e proventos mensais.

O usuário pode criar uma conta, fazer login e cadastrar seus ganhos e gastos.

## Tecnologias utilizadas

- Node.js
- Express
- HTML
- CSS
- JavaScript
- JWT
- bcryptjs

## Funcionalidades

- Cadastro de usuários.
- Login com email e senha.
- Cadastro de despesas e proventos.
- Listagem dos lançamentos.
- Edição e exclusão de lançamentos.
- Filtro por mês.
- Resumo mensal com proventos, despesas e saldo.
- Cada usuário pode visualizar somente seus próprios lançamentos.

## Como executar o projeto

1. Baixe ou clone o projeto.
2. Abra a pasta no VS Code.
3. Abra o terminal.
4. Execute o comando:

```bash
npm install
```

5. Depois, inicie o servidor:

```bash
npm start
```

6. Abra o navegador e acesse:

http://localhost:3000

## Testes

Os testes da API foram realizados pelo Postman, verificando o cadastro, login, criação, listagem, edição e exclusão dos lançamentos.

Também foi realizado um teste com dois usuários diferentes para verificar se cada um consegue acessar somente seus próprios dados.

## Observação

Os dados são armazenados em arrays no próprio código. Por isso, quando o servidor é reiniciado, os dados cadastrados são apagados.

Projeto desenvolvido para fins acadêmicos.
