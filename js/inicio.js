const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const fmt = (v) => brl.format(v || 0);

async function carregarDados() {
  const usuarioSalvo = JSON.parse(localStorage.getItem('usuarioLogado'));

  if (!usuarioSalvo || !usuarioSalvo.id) {
    window.location.href = 'login.html';
    return null;
  }

  try {
    const response = await axios.get(`http://localhost:3000/home/${usuarioSalvo.id}`);
    return response.data;
  } catch (error) {
    console.error("Erro no back-end:", error);
    alert("Erro ao conectar com o servidor. O node está rodando?");
    return null;
  }
}

function render(dados) {
  if (!dados) return;
  
  const { usuario, viagem, checklist, reembolsos, despesas } = dados;

  document.getElementById("nomeUsuario").textContent = usuario.nome;

  if (!usuario.maiorIdade) {
    document.getElementById("avisoMenor").classList.remove("oculto");
  }

  const card = document.getElementById("cardViagem");
  const vazio = document.getElementById("estadoVazio");

  if (!viagem) {
    card.classList.add("oculto");
    vazio.classList.remove("oculto");
    document.querySelectorAll(".atalho").forEach(b => {
      if (b.dataset.rota !== "busca") {
        b.disabled = true;
      }
    });
  } else {
    vazio.classList.add("oculto");
    card.classList.remove("oculto");
    
    document.getElementById("destinoViagem").textContent = viagem.destino;
    document.getElementById("periodoViagem").textContent = viagem.periodo;
    document.getElementById("tetoOrcamento").textContent = fmt(viagem.teto);
    document.getElementById("gastoOrcamento").textContent = fmt(viagem.gasto);

    const saldo = viagem.teto - viagem.gasto;
    const pct = Math.min((viagem.gasto / viagem.teto) * 100, 100);
    document.getElementById("barraProgresso").style.width = pct + "%";
    document.getElementById("saldoOrcamento").textContent = `Saldo: ${fmt(saldo)}`;
  }

  const pctCheck = checklist.total ? Math.round((checklist.marcados / checklist.total) * 100) : 0;
  document.getElementById("checklistPct").textContent = pctCheck + "%";
  document.getElementById("badgeReembolso").textContent = reembolsos.emAnalise;

  const lista = document.getElementById("listaDespesas");
  const semDespesas = document.getElementById("semDespesas");
  
  lista.innerHTML = ""; 

  if (despesas.length === 0) {
    semDespesas.classList.remove("oculto");
  } else {
    semDespesas.classList.add("oculto");
    despesas.forEach(d => {
      const li = document.createElement("li");
      li.innerHTML = `<span>${d.categoria}</span><span><strong>${fmt(d.valor)}</strong></span>`;
      lista.appendChild(li);
    });
  }
}

const btnBusca = document.querySelector('.atalho[data-rota="busca"]');
if (btnBusca) {
  btnBusca.addEventListener('click', () => {
    window.location.href = 'estabelecimentos.html';
  });
}

const btnChecklist = document.querySelector('.atalho[data-rota="checklist"]');
if (btnChecklist) {
  btnChecklist.addEventListener('click', () => {
    window.location.href = 'checklist.html';
  });
}

(async function init() {
  const dados = await carregarDados();
  render(dados);
})();

window.avisarModulo = (event, nomeModulo) => {
  event.preventDefault();
  alert(`O módulo "${nomeModulo}" está consolidado no seu painel principal e será expandido na próxima versão.`);
};
