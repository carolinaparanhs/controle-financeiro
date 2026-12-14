const API = "";
let token = localStorage.getItem("token");
let nomeLogado = localStorage.getItem("nome");
let idEmEdicao = null;

const $ = id => document.getElementById(id);
const dinheiro = valor => Number(valor).toLocaleString("pt-BR", {
  style: "currency", currency: "BRL"
});

function mostrarMensagem(texto, erro = false) {
  $("mensagem").textContent = texto;
  $("mensagem").style.color = erro ? "#c0392b" : "#16834a";
}

function mostrarSistema() {
  $("areaAcesso").classList.add("escondido");
  $("areaSistema").classList.remove("escondido");
  $("nomeUsuario").textContent = nomeLogado || "";
  if (!$("filtroMes").value) {
    $("filtroMes").value = new Date().toISOString().slice(0, 7);
  }
  carregarDados();
}

function mostrarAcesso() {
  $("areaSistema").classList.add("escondido");
  $("areaAcesso").classList.remove("escondido");
}

async function requisicao(url, opcoes = {}) {
  const cabecalhos = { "Content-Type": "application/json" };
  if (token) cabecalhos.Authorization = "Bearer " + token;

  const resposta = await fetch(API + url, {
    ...opcoes,
    headers: { ...cabecalhos, ...(opcoes.headers || {}) }
  });

  const dados = await resposta.json();
  if (!resposta.ok) throw new Error(dados.mensagem || "Ocorreu um erro.");
  return dados;
}

// Troca entre as telas de login e cadastro
$("abaLogin").onclick = () => {
  $("formLogin").classList.remove("escondido");
  $("formCadastro").classList.add("escondido");
  $("abaLogin").classList.add("ativa");
  $("abaCadastro").classList.remove("ativa");
};
$("abaCadastro").onclick = () => {
  $("formCadastro").classList.remove("escondido");
  $("formLogin").classList.add("escondido");
  $("abaCadastro").classList.add("ativa");
  $("abaLogin").classList.remove("ativa");
};

// Cadastro
$("formCadastro").addEventListener("submit", async evento => {
  evento.preventDefault();
  try {
    const dados = await requisicao("/usuarios", {
      method: "POST",
      body: JSON.stringify({
        nome: $("cadNome").value,
        email: $("cadEmail").value,
        senha: $("cadSenha").value
      })
    });
    mostrarMensagem(dados.mensagem + " Agora faça login.");
    $("formCadastro").reset();
    $("abaLogin").click();
  } catch (erro) {
    mostrarMensagem(erro.message, true);
  }
});

// Login
$("formLogin").addEventListener("submit", async evento => {
  evento.preventDefault();
  try {
    const dados = await requisicao("/login", {
      method: "POST",
      body: JSON.stringify({
        email: $("loginEmail").value,
        senha: $("loginSenha").value
      })
    });
    token = dados.token;
    nomeLogado = dados.nome;
    localStorage.setItem("token", token);
    localStorage.setItem("nome", nomeLogado);
    mostrarMensagem(dados.mensagem);
    mostrarSistema();
  } catch (erro) {
    mostrarMensagem(erro.message, true);
  }
});

// Carrega lista e resumo do mês selecionado
async function carregarDados() {
  const mes = $("filtroMes").value;
  if (!mes) return;

  try {
    const [lista, resumo] = await Promise.all([
      requisicao("/lancamentos?mes=" + mes),
      requisicao("/resumo?mes=" + mes)
    ]);

    $("totalProventos").textContent = dinheiro(resumo.proventos);
    $("totalDespesas").textContent = dinheiro(resumo.despesas);
    $("saldo").textContent = dinheiro(resumo.saldo);

    $("listaLancamentos").innerHTML = "";
    if (lista.length === 0) {
      $("listaLancamentos").innerHTML = '<p class="vazio">Nenhum lançamento neste mês.</p>';
      return;
    }

    lista.forEach(l => {
      const item = document.createElement("div");
      item.className = "item";

      const informacoes = document.createElement("div");
      const titulo = document.createElement("strong");
      titulo.textContent = l.descricao;
      const detalhes = document.createElement("small");
      detalhes.textContent = `${l.categoria} • ${l.data}`;
      informacoes.append(titulo, detalhes);

      const ladoDireito = document.createElement("div");
      ladoDireito.className = "acoes";
      const valor = document.createElement("span");
      valor.className = l.tipo === "provento" ? "valor-provento" : "valor-despesa";
      valor.textContent = (l.tipo === "provento" ? "+ " : "- ") + dinheiro(l.valor);

      const editar = document.createElement("button");
      editar.textContent = "Editar";
      editar.onclick = () => prepararEdicao(l);

      const excluir = document.createElement("button");
      excluir.textContent = "Excluir";
      excluir.className = "excluir";
      excluir.onclick = () => excluirLancamento(l.id);

      ladoDireito.append(valor, editar, excluir);
      item.append(informacoes, ladoDireito);
      $("listaLancamentos").appendChild(item);
    });
  } catch (erro) {
    mostrarMensagem(erro.message, true);
  }
}

// Cadastro e edição usam o mesmo formulário
$("formLancamento").addEventListener("submit", async evento => {
  evento.preventDefault();
  const dados = {
    descricao: $("descricao").value,
    tipo: $("tipo").value,
    valor: Number($("valor").value),
    categoria: $("categoria").value,
    data: $("data").value
  };

  try {
    const url = idEmEdicao ? "/lancamentos/" + idEmEdicao : "/lancamentos";
    const metodo = idEmEdicao ? "PUT" : "POST";
    const resposta = await requisicao(url, {
      method: metodo,
      body: JSON.stringify(dados)
    });
    mostrarMensagem(resposta.mensagem);
    limparFormulario();
    carregarDados();
  } catch (erro) {
    mostrarMensagem(erro.message, true);
  }
});

function prepararEdicao(lancamento) {
  idEmEdicao = lancamento.id;
  $("descricao").value = lancamento.descricao;
  $("tipo").value = lancamento.tipo;
  $("valor").value = lancamento.valor;
  $("categoria").value = lancamento.categoria;
  $("data").value = lancamento.data;
  $("tituloFormulario").textContent = "Editar lançamento";
  $("btnSalvar").textContent = "Salvar alterações";
  $("btnCancelarEdicao").classList.remove("escondido");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function limparFormulario() {
  idEmEdicao = null;
  $("formLancamento").reset();
  $("tituloFormulario").textContent = "Novo lançamento";
  $("btnSalvar").textContent = "Adicionar lançamento";
  $("btnCancelarEdicao").classList.add("escondido");
}

$("btnCancelarEdicao").onclick = limparFormulario;

async function excluirLancamento(id) {
  if (!confirm("Tem certeza que deseja excluir este lançamento?")) return;

  try {
    const dados = await requisicao("/lancamentos/" + id, { method: "DELETE" });
    mostrarMensagem(dados.mensagem);
    carregarDados();
  } catch (erro) {
    mostrarMensagem(erro.message, true);
  }
}

$("filtroMes").addEventListener("change", carregarDados);

// Sair do sistema
$("btnSair").onclick = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("nome");
  token = null;
  nomeLogado = null;
  mostrarAcesso();
  mostrarMensagem("Você saiu do sistema.");
};

if (token) mostrarSistema(); else mostrarAcesso();