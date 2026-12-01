const usuarioLogado = JSON.parse(localStorage.getItem('usuarioLogado'));

// Proteção de rota no Front-end (RBAC)
if (!usuarioLogado || usuarioLogado.tipo !== 'admin') {
  alert('Acesso restrito ao perfil Administrador.');
  window.location.href = 'login.html';
}

document.getElementById('nomeAdmin').textContent = usuarioLogado.nome || 'Administrador';

const apiAdmin = axios.create({
  baseURL: 'http://localhost:3000',
  headers: {
    'x-admin-id': usuarioLogado.id
  }
});

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

async function carregarPainelAdmin() {
  try {
    const { data } = await apiAdmin.get('/admin/dashboard');

    document.getElementById('mReembolsos').textContent = data.metricas.reembolsosPendentes;
    document.getElementById('mEstabelecimentos').textContent = data.metricas.estabelecimentosAtivos;
    document.getElementById('mViajantes').textContent = data.metricas.totalViajantes;
    document.getElementById('mMenores').textContent = data.metricas.viajantesMenores;

    renderEstabelecimentos(data.estabelecimentos);
    renderReembolsos(data.reembolsos);
  } catch (err) {
    console.error(err);
    alert(err.response?.data?.erro || 'Erro ao carregar dados administrativos.');
  }
}

let listaEstabelecimentosCache = [];

function renderEstabelecimentos(lista) {
  listaEstabelecimentosCache = lista || [];
  const container = document.getElementById('listaAdminEstabelecimentos');
  container.innerHTML = '';

  if (listaEstabelecimentosCache.length === 0) {
    container.innerHTML = '<p class="vazio-msg">Nenhum estabelecimento cadastrado.</p>';
    return;
  }

  listaEstabelecimentosCache.forEach((est) => {
    const div = document.createElement('div');
    div.className = 'item-admin';
    div.id = `est-row-${est.id_estabelecimento}`;

    const precoTexto = est.faixa_preco ? est.faixa_preco : 'Sem faixa definida';

    div.innerHTML = `
      <div class="item-info">
        <h4>${est.nome}</h4>
        <p>Categoria: <strong>${est.categoria}</strong> &bull; Faixa: <strong>${precoTexto}</strong> &bull; Horário: ${est.horario_abertura || '--'} às ${est.horario_fechamento || '--'}</p>
      </div>
      <div class="item-acoes">
        <span class="status-tag ${est.ativo ? '' : 'inativo'}">${est.ativo ? 'Ativo' : 'Oculto'}</span>
        <button class="btn-acao" onclick="abrirEdicaoEstabelecimento(${est.id_estabelecimento})">Editar</button>
        <button class="btn-acao" onclick="alternarStatusEstabelecimento(${est.id_estabelecimento}, ${!est.ativo})">
          ${est.ativo ? 'Desativar' : 'Ativar'}
        </button>
        <button class="btn-acao btn-excluir" onclick="excluirEstabelecimento(${est.id_estabelecimento}, '${est.nome.replace(/'/g, "\\'")}')">
          Excluir
        </button>
      </div>
    `;
    container.appendChild(div);
  });
}

// Abre formulário inline no próprio card para editar preço, categoria, nome e horário
window.abrirEdicaoEstabelecimento = (id) => {
  const est = listaEstabelecimentosCache.find(item => item.id_estabelecimento === id);
  if (!est) return;

  const row = document.getElementById(`est-row-${id}`);
  row.innerHTML = `
    <div class="edit-inline-grid">
      <input type="text" id="edit-nome-${id}" value="${est.nome}" placeholder="Nome" />
      <select id="edit-cat-${id}">
        <option value="restaurante" ${est.categoria === 'restaurante' ? 'selected' : ''}>Restaurante</option>
        <option value="mercado" ${est.categoria === 'mercado' ? 'selected' : ''}>Mercado</option>
        <option value="hospedagem" ${est.categoria === 'hospedagem' ? 'selected' : ''}>Hospedagem</option>
        <option value="atracao" ${est.categoria === 'atracao' ? 'selected' : ''}>Atração</option>
      </select>
      <select id="edit-preco-${id}">
        <option value="economico" ${est.faixa_preco === 'economico' ? 'selected' : ''}>Econômico</option>
        <option value="moderado" ${est.faixa_preco === 'moderado' ? 'selected' : ''}>Moderado</option>
        <option value="alto" ${est.faixa_preco === 'alto' ? 'selected' : ''}>Alto</option>
      </select>
      <input type="time" id="edit-abertura-${id}" value="${(est.horario_abertura || '08:00').slice(0, 5)}" />
      <input type="time" id="edit-fechamento-${id}" value="${(est.horario_fechamento || '22:00').slice(0, 5)}" />
    </div>
    <div class="item-acoes">
      <button class="btn-acao primario" onclick="salvarEdicaoEstabelecimento(${id})">Salvar</button>
      <button class="btn-acao" onclick="carregarPainelAdmin()">Cancelar</button>
    </div>
  `;
};

window.salvarEdicaoEstabelecimento = async (id) => {
  try {
    await apiAdmin.put(`/admin/estabelecimentos/${id}`, {
      nome: document.getElementById(`edit-nome-${id}`).value.trim(),
      categoria: document.getElementById(`edit-cat-${id}`).value,
      faixa_preco: document.getElementById(`edit-preco-${id}`).value,
      horario_abertura: document.getElementById(`edit-abertura-${id}`).value,
      horario_fechamento: document.getElementById(`edit-fechamento-${id}`).value
    });
    carregarPainelAdmin();
  } catch (err) {
    alert(err.response?.data?.erro || 'Erro ao salvar alterações.');
  }
};

window.excluirEstabelecimento = async (id, nome) => {
  if (!confirm(`Tem certeza que deseja excluir "${nome}" permanentemente?`)) return;

  try {
    await apiAdmin.delete(`/admin/estabelecimentos/${id}`);
    carregarPainelAdmin();
  } catch (err) {
    alert(err.response?.data?.erro || 'Erro ao excluir estabelecimento.');
  }
};

function renderReembolsos(lista) {
  const container = document.getElementById('listaAdminReembolsos');
  container.innerHTML = '';

  if (!lista || lista.length === 0) {
    container.innerHTML = '<p class="vazio-msg">Nenhuma solicitação de reembolso registrada.</p>';
    return;
  }

  lista.forEach((r) => {
    const div = document.createElement('div');
    div.className = 'item-admin';
    div.innerHTML = `
      <div class="item-info">
        <h4>${r.nome_viajante} &mdash; ${r.destino_cidade} (${brl.format(r.valor_solicitado)})</h4>
        <p>${r.motivo}</p>
      </div>
      <div class="item-acoes">
        <span class="status-tag">${r.status}</span>
        <button class="btn-acao primario" onclick="auditarReembolso(${r.id_reembolso}, 'aprovado')">Aprovar</button>
        <button class="btn-acao" onclick="auditarReembolso(${r.id_reembolso}, 'rejeitado')">Rejeitar</button>
      </div>
    `;
    container.appendChild(div);
  });
}

// Cadastrar novo estabelecimento
document.getElementById('formNovoEstabelecimento').addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    await apiAdmin.post('/admin/estabelecimentos', {
      nome: document.getElementById('estNome').value,
      categoria: document.getElementById('estCategoria').value,
      faixa_preco: document.getElementById('estPreco').value,
      horario_abertura: document.getElementById('estAbertura').value,
      horario_fechamento: document.getElementById('estFechamento').value
    });
    e.target.reset();
    carregarPainelAdmin();
  } catch (err) {
    alert(err.response?.data?.erro || 'Erro ao adicionar estabelecimento.');
  }
});

// Moderar status do estabelecimento
window.alternarStatusEstabelecimento = async (id, novoStatus) => {
  try {
    await apiAdmin.patch(`/admin/estabelecimentos/${id}/status`, { ativo: novoStatus });
    carregarPainelAdmin();
  } catch (err) {
    alert('Erro ao atualizar status.');
  }
};

// Auditar reembolso
window.auditarReembolso = async (id, status) => {
  try {
    await apiAdmin.patch(`/admin/reembolsos/${id}`, { status });
    carregarPainelAdmin();
  } catch (err) {
    alert('Erro ao atualizar reembolso.');
  }
};

// Logout
document.getElementById('btnSairAdmin').addEventListener('click', () => {
  localStorage.removeItem('usuarioLogado');
  window.location.href = 'login.html';
});

carregarPainelAdmin();