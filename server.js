const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const path = require("path");

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const PORT = 3000;
const CHAVE_JWT = "chave_secreta_do_projeto";
let usuarios = [];
let lancamentos = [];
let proximoUsuarioId = 1;
let proximoLancamentoId = 1;

// CADASTRO
app.post("/usuarios", async (req, res) => {
  const { nome, email, senha } = req.body;

  if (!nome || !email || !senha) {
    return res.status(400).json({ mensagem: "Preencha nome, email e senha." });
  }

  const emailExiste = usuarios.find(u => u.email === email);
  if (emailExiste) {
    return res.status(400).json({ mensagem: "Este email já está cadastrado." });
  }

  const senhaHash = await bcrypt.hash(senha, 10);
  const usuario = {
    id: proximoUsuarioId++,
    nome,
    email,
    senha: senhaHash
  };

  usuarios.push(usuario);
  res.status(201).json({ mensagem: "Usuário cadastrado com sucesso!" });
});

// LOGIN
app.post("/login", async (req, res) => {
  const { email, senha } = req.body;

  if (!email || !senha) {
    return res.status(400).json({ mensagem: "Informe email e senha." });
  }

  const usuario = usuarios.find(u => u.email === email);
  if (!usuario) {
    return res.status(401).json({ mensagem: "Email ou senha incorretos." });
  }

  const senhaCorreta = await bcrypt.compare(senha, usuario.senha);
  if (!senhaCorreta) {
    return res.status(401).json({ mensagem: "Email ou senha incorretos." });
  }

  const token = jwt.sign(
    { id: usuario.id, nome: usuario.nome },
    CHAVE_JWT,
    { expiresIn: "1h" }
  );

  res.json({
    mensagem: "Login realizado com sucesso!",
    token,
    nome: usuario.nome
  });
});

// MIDDLEWARE: CONFERE O TOKEN
function autenticar(req, res, next) {
  const cabecalho = req.headers.authorization;

  if (!cabecalho) {
    return res.status(401).json({ mensagem: "Token não informado." });
  }

  const partes = cabecalho.split(" ");
  if (partes.length !== 2 || partes[0] !== "Bearer") {
    return res.status(401).json({ mensagem: "Formato do token inválido." });
  }

  try {
    const dados = jwt.verify(partes[1], CHAVE_JWT);
    req.usuarioId = dados.id;
    next();
  } catch (erro) {
    return res.status(401).json({ mensagem: "Token inválido ou expirado." });
  }
}

// LISTAR LANÇAMENTOS DO USUÁRIO LOGADO
app.get("/lancamentos", autenticar, (req, res) => {
  let resultado = lancamentos.filter(l => l.usuarioId === req.usuarioId);

  if (req.query.mes) {
    resultado = resultado.filter(l => l.data.startsWith(req.query.mes));
  }

  res.json(resultado);
});

// CADASTRAR LANÇAMENTO
app.post("/lancamentos", autenticar, (req, res) => {
  const { descricao, tipo, valor, categoria, data } = req.body;

  if (!descricao || !tipo || valor === undefined || !categoria || !data) {
    return res.status(400).json({ mensagem: "Preencha todos os campos." });
  }

  if (!["despesa", "provento"].includes(tipo)) {
    return res.status(400).json({ mensagem: "O tipo deve ser despesa ou provento." });
  }

  if (typeof valor !== "number" || !Number.isFinite(valor) || valor <= 0) {
    return res.status(400).json({ mensagem: "O valor deve ser um número positivo." });
  }

  const lancamento = {
    id: proximoLancamentoId++,
    descricao,
    tipo,
    valor,
    categoria,
    data,
    usuarioId: req.usuarioId
  };

  lancamentos.push(lancamento);
  res.status(201).json({ mensagem: "Lançamento cadastrado!", lancamento });
});

// EDITAR LANÇAMENTO
app.put("/lancamentos/:id", autenticar, (req, res) => {
  const id = Number(req.params.id);
  const lancamento = lancamentos.find(
    l => l.id === id && l.usuarioId === req.usuarioId
  );

  if (!lancamento) {
    return res.status(404).json({ mensagem: "Lançamento não encontrado." });
  }

  const { descricao, tipo, valor, categoria, data } = req.body;

  if (!descricao || !tipo || valor === undefined || !categoria || !data) {
    return res.status(400).json({ mensagem: "Preencha todos os campos." });
  }

  if (!["despesa", "provento"].includes(tipo)) {
    return res.status(400).json({ mensagem: "O tipo deve ser despesa ou provento." });
  }

  if (typeof valor !== "number" || !Number.isFinite(valor) || valor <= 0) {
    return res.status(400).json({ mensagem: "O valor deve ser um número positivo." });
  }

  lancamento.descricao = descricao;
  lancamento.tipo = tipo;
  lancamento.valor = valor;
  lancamento.categoria = categoria;
  lancamento.data = data;

  res.json({ mensagem: "Lançamento atualizado!", lancamento });
});

// EXCLUIR LANÇAMENTO
app.delete("/lancamentos/:id", autenticar, (req, res) => {
  const id = Number(req.params.id);
  const indice = lancamentos.findIndex(
    l => l.id === id && l.usuarioId === req.usuarioId
  );

  if (indice === -1) {
    return res.status(404).json({ mensagem: "Lançamento não encontrado." });
  }

  lancamentos.splice(indice, 1);
  res.json({ mensagem: "Lançamento excluído com sucesso!" });
});

// RESUMO DO MÊS
app.get("/resumo", autenticar, (req, res) => {
  const mes = req.query.mes;

  if (!mes || !/^\d{4}-\d{2}$/.test(mes)) {
    return res.status(400).json({ mensagem: "Informe o mês no formato AAAA-MM." });
  }

  const doMes = lancamentos.filter(
    l => l.usuarioId === req.usuarioId && l.data.startsWith(mes)
  );

  const proventos = doMes
    .filter(l => l.tipo === "provento")
    .reduce((total, l) => total + l.valor, 0);

  const despesas = doMes
    .filter(l => l.tipo === "despesa")
    .reduce((total, l) => total + l.valor, 0);

  res.json({
    mes,
    proventos,
    despesas,
    saldo: proventos - despesas
  });
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});