# Controle Financeiro

Projeto acadêmico simples para registrar despesas e proventos mensais.

## Tecnologias
- Node.js
- Express
- HTML, CSS e JavaScript
- JWT para login
- bcryptjs para hash das senhas
- Arrays para armazenar os dados em memória

## 1. Requisitos
Instale o Node.js. Para conferir se está instalado, abra o terminal e execute:

```bash
node -v
npm -v
```

## 2. Instalar o projeto
Abra o terminal dentro da pasta `controle-financeiro` e execute:

```bash
npm install
```

## 3. Iniciar o servidor

```bash
npm start
```

Acesse no navegador: http://localhost:3000

O backend e o frontend são executados pelo mesmo servidor Express.

## 4. Como testar
1. Abra o sistema e crie uma conta.
2. Entre com o email e a senha cadastrados.
3. Cadastre proventos e despesas.
4. Altere o mês para filtrar os lançamentos.
5. Use os botões Editar e Excluir.

## 5. Testes no Postman

Base URL: `http://localhost:3000`

### Cadastro
- Método: POST
- URL: `/usuarios`
- Body > raw > JSON:

```json
{
  "nome": "Ana",
  "email": "ana@email.com",
  "senha": "123456"
}
```

Cadastre também um segundo usuário, por exemplo Bruno, com outro email.

### Login
- Método: POST
- URL: `/login`
- Body:

```json
{
  "email": "ana@email.com",
  "senha": "123456"
}
```

Copie o token que aparece na resposta.

### Configurar autenticação
Nas rotas protegidas, abra a aba Authorization, escolha Bearer Token e cole o token.

### Cadastrar lançamento
- POST `/lancamentos`
- Body:

```json
{
  "descricao": "Salário",
  "tipo": "provento",
  "valor": 2500,
  "categoria": "Trabalho",
  "data": "2026-12-05"
}
```

Cadastre também uma despesa:

```json
{
  "descricao": "Alimentação",
  "tipo": "despesa",
  "valor": 350,
  "categoria": "Comida",
  "data": "2026-12-10"
}
```

### Listar e filtrar
- GET `/lancamentos`
- GET `/lancamentos?mes=2026-12`

### Resumo mensal
- GET `/resumo?mes=2026-12`

### Editar
- PUT `/lancamentos/1`
- Envie no Body todos os campos do lançamento, com os valores atualizados.

### Excluir
- DELETE `/lancamentos/1`

### Testar a segurança entre usuários
1. Faça login como Ana e cadastre um lançamento.
2. Guarde o ID desse lançamento.
3. Faça login como Bruno e copie o token de Bruno.
4. Tente consultar, editar ou excluir o ID criado por Ana usando o token de Bruno.
5. O sistema deverá responder `404 Lançamento não encontrado`.

Isso acontece porque as rotas procuram o lançamento pelo ID e também pelo ID do usuário autenticado.

## 6. Observações
- As senhas são armazenadas usando hash com bcryptjs.
- O token JWT expira em uma hora.
- O ID do proprietário é definido pelo backend, nunca pelo formulário.
- Cada usuário só acessa seus próprios lançamentos.
- Os dados ficam em arrays e são perdidos quando o servidor é reiniciado.
- A chave JWT está escrita diretamente no código apenas para simplificar o exercício. Em um projeto real, use uma variável de ambiente.
