const btnBuscar = document.getElementById('btnBuscar');
const filtroCategoria = document.getElementById('filtroCategoria');
const filtroFaixaPreco = document.getElementById('filtroFaixaPreco');
const listaEstabelecimentos = document.getElementById('listaEstabelecimentos');

// Função para deixar as palavras bonitas na tela
function formatarTexto(texto) {
  if (!texto) return '';
  if (texto === 'hotel') return 'Hospedagem';
  if (texto === 'luxo') return 'Alto / Luxo';
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

async function buscarEstabelecimentos() {
  try {
    const params = {};

    if (filtroCategoria.value) {
      params.categoria = filtroCategoria.value;
    }

    if (filtroFaixaPreco.value) {
      params.faixa_preco = filtroFaixaPreco.value;
    }

    const response = await axios.get('http://localhost:3000/estabelecimentos', { params });
    console.log("Lista de estabelecimentos recebida:", response.data);

    const estabelecimentos = response.data;

    listaEstabelecimentos.innerHTML = '';

    if (estabelecimentos.length === 0) {
      listaEstabelecimentos.innerHTML = '<p style="font-size: 13px; color: #8a97a8; text-align: center;">Nenhum estabelecimento encontrado.</p>';
      return;
    }

    estabelecimentos.forEach((item) => {
      const card = document.createElement('div');
      card.className = 'card-item';
      
      // Formata os horários para tirar os segundos (ex: 08:00:00 -> 08:00)
      const abertura = item.horario_abertura ? item.horario_abertura.slice(0, 5) : '--:--';
      const fechamento = item.horario_fechamento ? item.horario_fechamento.slice(0, 5) : '--:--';

      card.innerHTML = `
        <h3>${item.nome}</h3>
        <p>Categoria: <strong>${formatarTexto(item.categoria)}</strong> | Preço: <strong>${formatarTexto(item.faixa_preco)}</strong></p>
        <p>Avaliação: ${item.avaliacao_media ?? 'Sem nota'} | Horário: ${abertura} às ${fechamento}</p>
      `;
      listaEstabelecimentos.appendChild(card);
    });
  } catch (error) {
    console.error("Erro ao buscar estabelecimentos:", error);
    alert("Erro ao carregar a lista de estabelecimentos.");
    listaEstabelecimentos.innerHTML = '<p style="font-size: 13px; color: #8a97a8; text-align: center;">Erro ao buscar estabelecimentos.</p>';
  }
}

btnBuscar.addEventListener('click', buscarEstabelecimentos);
window.addEventListener('DOMContentLoaded', buscarEstabelecimentos);