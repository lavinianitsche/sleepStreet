const formLogin = document.getElementById('formLogin');

if (formLogin) {
  formLogin.addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = document.getElementById('email').value.trim().toLowerCase();
    const senha = document.getElementById('senha').value;

    try {
      const resposta = await axios.post('http://localhost:3000/login', {
        email,
        senha
      });

      const usuario = resposta.data.usuario;
      alert(`Bem-vindo(a), ${usuario.nome}!`);

      localStorage.setItem('usuarioLogado', JSON.stringify(usuario));

      if (usuario.tipo === 'admin') {
        window.location.href = 'admin.html';
      } else {
        window.location.href = 'inicio.html';
      }

    } catch (erro) {
      console.error('erro ao logar:', erro);
      const msgErro = erro.response?.data?.erro || 'E-mail ou senha incorretos.';
      alert(msgErro);
    }
  });
}

const formCadastro = document.getElementById('formCadastro');
const dataNascimentoInput = document.getElementById('dataNascimento');
const blocoResponsavel = document.getElementById('grupoResponsavel') || document.getElementById('blocoResponsavel');

function calcularIdade(dataNascimento) {
  const hoje = new Date();
  const [ano, mesNasc, dia] = dataNascimento.split('-').map(Number);
  let idade = hoje.getFullYear() - ano;
  const mes = (hoje.getMonth() + 1) - mesNasc;
  if (mes < 0 || (mes === 0 && hoje.getDate() < dia)) {
    idade--;
  }
  return idade;
}

if (dataNascimentoInput && blocoResponsavel) {
  dataNascimentoInput.addEventListener('change', (e) => {
    const idade = calcularIdade(e.target.value);
    const inputResp = document.getElementById('emailResponsavel');
    if (idade < 18) {
      blocoResponsavel.style.display = 'flex';
      if (inputResp) inputResp.required = true;
    } else {
      blocoResponsavel.style.display = 'none';
      if (inputResp) {
        inputResp.required = false;
        inputResp.value = '';
      }
    }
  });
}

if (formCadastro) {
  formCadastro.addEventListener('submit', async (e) => {
    e.preventDefault();

    const nome = document.getElementById('nome').value.trim();
    const email = document.getElementById('email').value.trim().toLowerCase();
    const senha = document.getElementById('senha').value;
    const dataNascimento = document.getElementById('dataNascimento').value;
    const emailResponsavel = document.getElementById('emailResponsavel')?.value.trim().toLowerCase();
    const consentimentoGeo = document.getElementById('consentimentoGeo').checked ? 1 : 0;

    try {
      const resposta = await axios.post('http://localhost:3000/cadastro', {
        nome,
        email,
        senha,
        dataNascimento,
        emailResponsavel: emailResponsavel || null,
        consentimentoGeo
      });

      alert(resposta.data.mensagem || 'Cadastro realizado com sucesso!');
      window.location.href = 'login.html';

    } catch (erro) {
      console.error('erro ao cadastrar:', erro);
      const msgErro = erro.response?.data?.erro || 'Erro ao conectar com o servidor.';
      alert(msgErro);
    }
  });
}