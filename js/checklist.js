const usuarioLogado = JSON.parse(localStorage.getItem('usuarioLogado'));

if (!usuarioLogado) {
  window.location.href = 'login.html';
}

const API_URL = 'http://localhost:3000';

async function carregarChecklist() {
  try {
    const { data } = await axios.get(`${API_URL}/checklist/${usuarioLogado.id}`);
    renderChecklist(data);
  } catch (err) {
    console.error('Erro ao carregar checklist:', err);
  }
}

function renderChecklist(itens) {
  const container = document.getElementById('listaChecklist');
  const total = itens.length;
  // CORREÇÃO: Lendo 'item_checado' do banco de dados
  const concluidos = itens.filter(i => i.item_checado === 1 || i.item_checado === true).length;
  const percentual = total > 0 ? Math.round((concluidos / total) * 100) : 0;

  document.getElementById('textoProgresso').textContent = `${percentual}%`;
  document.getElementById('contadorItens').textContent = `${concluidos}/${total} itens`;
  document.getElementById('barraProgressoFill').style.width = `${percentual}%`;

  localStorage.setItem('progressoChecklistLaviAir', percentual);

  container.innerHTML = '';

  if (total === 0) {
    container.innerHTML = '<p class="vazio-msg">Sua mala ainda está vazia. Use o gerador acima ou adicione itens manualmente!</p>';
    return;
  }

  itens.forEach((item) => {
    const div = document.createElement('div');
    const isChecked = item.item_checado === 1 || item.item_checado === true;
    div.className = `item-mala ${isChecked ? 'concluido' : ''}`;
    div.innerHTML = `
      <label class="item-mala-esq">
        <input type="checkbox" ${isChecked ? 'checked' : ''} onchange="alternarItem(${item.id_checklist_item}, this.checked)" />
        <span class="item-nome">${item.nome_item}</span>
      </label>
      <div class="item-dir">
        <span class="qtd-badge">1x</span> <!-- Como o DER nao tem quantidade, fixei em 1x -->
        <button class="btn-remover" title="Remover item" onclick="removerItem(${item.id_checklist_item})">&times;</button>
      </div>
    `;
    container.appendChild(div);
  });
}

document.getElementById('formGerarChecklist').addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    await axios.post(`${API_URL}/checklist/gerar`, {
      idUsuario: usuarioLogado.id,
      dias: document.getElementById('diasViagem').value,
      clima: document.getElementById('climaViagem').value,
      perfil: document.getElementById('perfilViagem').value,
      limparAnteriores: document.getElementById('limparAnteriores').checked
    });
    carregarChecklist();
  } catch (err) {
    alert(err.response?.data?.erro || 'Erro ao gerar lista de bagagem.');
  }
});

document.getElementById('formNovoItem').addEventListener('submit', async (e) => {
  e.preventDefault();
  const nomeInput = document.getElementById('novoItemNome');
  const qtdInput = document.getElementById('novoItemQtd');

  try {
    await axios.post(`${API_URL}/checklist`, {
      idUsuario: usuarioLogado.id,
      nome_item: nomeInput.value.trim(),
      quantidade: qtdInput.value
    });
    nomeInput.value = '';
    qtdInput.value = 1;
    carregarChecklist();
  } catch (err) {
    alert(err.response?.data?.erro || 'Erro ao adicionar item.');
  }
});

window.alternarItem = async (idItem, item_checado) => {
  try {
    await axios.patch(`${API_URL}/checklist/${idItem}`, { item_checado });
    carregarChecklist();
  } catch (err) {
    console.error(err);
  }
};

window.removerItem = async (idItem) => {
  try {
    await axios.delete(`${API_URL}/checklist/${idItem}`);
    carregarChecklist();
  } catch (err) {
    console.error(err);
  }
};

carregarChecklist();