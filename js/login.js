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

      if (usuario.tipo === 'administrador') {
        window.location.href = 'admin.html';
      } else {
        window.location.href = 'inicio.html';
      }

    } catch (erro) {
      console.error('Erro ao logar:', erro);
      const msgErro = erro.response?.data?.erro || 'E-mail ou senha incorretos.';
      alert(msgErro);
    }
  });
}
