import { useState, useEffect, useRef } from "react";
import ChamadoItem from "./ChamadoItem";
import "./App.css";

const API_URL = "http://127.0.0.1:8000";

function App() {
  const [chamados, setChamados] = useState([]);
  const [resumo, setResumo] = useState({ total: 0, abertos: 0, emAndamento: 0, concluidos: 0 });
  const [filtroStatus, setFiltroStatus] = useState("");
  const [filtroPrioridade, setFiltroPrioridade] = useState("");
  const [ordenacao, setOrdenacao] = useState("id_asc");
  function alternarOrdenacao(coluna) {
    if (coluna === "id") {
      setOrdenacao(ordenacao === "id_asc" ? "id_desc" : "id_asc");
    } else if (coluna === "urgencia") {
      setOrdenacao(ordenacao === "urgencia_desc" ? "urgencia_asc" : "urgencia_desc");
    }
  }

  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");

  // Tema e Barra Superior Inteligente
  const [tema, setTema] = useState("escuro");
  const [mostrarNavbar, setMostrarNavbar] = useState(true);
  const ultimoScroll = useRef(0);

    // Carrossel de imagens do Hero
  const imagensHero = ["/hero-1.jpg", "/hero-2.jpg", "/hero-3.jpg"];
  const [indiceHero, setIndiceHero] = useState(0);

  // Estados do formulário
  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [solicitante, setSolicitante] = useState("");
  const [prioridade, setPrioridade] = useState("baixa");
  const [enviando, setEnviando] = useState(false);

  // Aplica a classe do tema no body
  useEffect(() => {
    if (tema === "claro") {
      document.body.classList.add("tema-claro");
    } else {
      document.body.classList.remove("tema-claro");
    }
  }, [tema]);

  // Controla a aparição da navbar ao subir a página ou chegar no topo
  useEffect(() => {
    function aoRolar() {
      const scrollAtual = window.scrollY;
      if (scrollAtual <= 10 || scrollAtual < ultimoScroll.current) {
        setMostrarNavbar(true);
      } else {
        setMostrarNavbar(false);
      }
      ultimoScroll.current = scrollAtual;
    }

    window.addEventListener("scroll", aoRolar, { passive: true });
    return () => window.removeEventListener("scroll", aoRolar);
  }, []);

    // Faz o toast desaparecer automaticamente após 2 segundos
  useEffect(() => {
    if (!sucesso && !erro) return;
    const timer = setTimeout(() => {
      setSucesso("");
      setErro("");
    }, 2000);
    return () => clearTimeout(timer);
  }, [sucesso, erro]);

    // Alterna a imagem de fundo do Hero a cada 3 segundos
  useEffect(() => {
    const intervalo = setInterval(() => {
      setIndiceHero((atual) => (atual + 1) % imagensHero.length);
    }, 3000);
    return () => clearInterval(intervalo);
  }, []);

  async function carregarChamados() {
    try {
      setCarregando(true);
      setErro("");

      const respTodos = await fetch(API_URL + "/chamados");
      if (!respTodos.ok) throw new Error("Erro ao buscar resumo");
      const todos = await respTodos.json();

      setResumo({
        total: todos.length,
        abertos: todos.filter((c) => c.status === "aberto").length,
        emAndamento: todos.filter((c) => c.status === "em_andamento").length,
        concluidos: todos.filter((c) => c.status === "concluido").length,
      });

      const params = new URLSearchParams();
      if (filtroStatus) params.append("status", filtroStatus);
      if (filtroPrioridade) params.append("prioridade", filtroPrioridade);

      const respFiltrada = await fetch(API_URL + "/chamados?" + params.toString());
      if (!respFiltrada.ok) throw new Error("Erro ao filtrar chamados");
      const dadosFiltrados = await respFiltrada.json();

      setChamados(dadosFiltrados);
    } catch (err) {
      setErro("Não foi possível conectar com a API. Verifique se o backend está ligado.");
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarChamados();
  }, [filtroStatus, filtroPrioridade]);

    async function handleCriarChamado(e) {
    e.preventDefault();
    setErro("");
    setSucesso("");

    // Validação em ordem (de cima para baixo)
    if (titulo.trim().length < 6) {
      setErro("O título deve ter pelo menos 6 caracteres.");
      return;
    }
    if (descricao.trim().length < 10) {
      setErro("A descrição deve ter pelo menos 10 caracteres.");
      return;
    }
    if (solicitante.trim().length < 3) {
      setErro("O nome do solicitante deve ter pelo menos 3 caracteres.");
      return;
    }

    try {
      setEnviando(true);
      const resposta = await fetch(API_URL + "/chamados", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ titulo, descricao, solicitante, prioridade }),
      });

      if (!resposta.ok) {
        throw new Error("Não foi possível cadastrar o chamado. Verifique os dados.");
      }

      setTitulo("");
      setDescricao("");
      setSolicitante("");
      setPrioridade("baixa");
      setSucesso("Chamado criado com sucesso!");
      carregarChamados();
    } catch (err) {
      setErro(err.message);
    } finally {
      setEnviando(false);
    }
  }

  async function handleSalvarEdicao(id, dadosEditados) {
    setErro("");
    setSucesso("");

    try {
      const resposta = await fetch(API_URL + "/chamados/" + id, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dadosEditados),
      });

      if (!resposta.ok) {
        const erroDados = await resposta.json();
        const detalhe = erroDados.detail?.[0]?.msg || "Erro ao validar edição.";
        throw new Error(detalhe);
      }

      setSucesso("Chamado atualizado com sucesso!");
      carregarChamados();
      return true;
    } catch (err) {
      setErro("Erro ao atualizar: " + err.message);
      return false;
    }
  }

  async function handleExcluirChamado(id, tituloChamado) {
    const confirmou = window.confirm("Tem certeza que deseja excluir o chamado #" + id + " (" + tituloChamado + ")?");
    if (!confirmou) return;

    setErro("");
    setSucesso("");

    try {
      const resposta = await fetch(API_URL + "/chamados/" + id, {
        method: "DELETE",
      });

      if (!resposta.ok) {
        throw new Error("Não foi possível excluir o chamado.");
      }

      setSucesso("Chamado excluído com sucesso!");
      carregarChamados();
    } catch (err) {
      setErro("Erro ao excluir: " + err.message);
    }
  }
  
  const pesoPrioridade = { alta: 3, media: 2, baixa: 1 };

  const chamadosOrdenados = [...chamados].sort((a, b) => {
    if (ordenacao === "id_asc") return a.id - b.id;
    if (ordenacao === "id_desc") return b.id - a.id;
    if (ordenacao === "urgencia_desc") {
      return pesoPrioridade[b.prioridade] - pesoPrioridade[a.prioridade];
    }
    if (ordenacao === "urgencia_asc") {
      return pesoPrioridade[a.prioridade] - pesoPrioridade[b.prioridade];
    }
    return 0;
  });

  return (
    <>
      {/* Barra Superior Inteligente */}
      <nav className={"navbar " + (mostrarNavbar ? "navbar-visivel" : "navbar-oculta")}>
        <div className="navbar-conteudo">
          <img
            src={tema === "escuro" ? "/logo-amf-escura.png" : "/logo-amf-clara.jpeg"}
            alt="Logo AMF"
            className="navbar-logo"
          />
          <span className="navbar-titulo">Central de Chamados - TecnoAMF</span>
                    <button
            type="button"
            className="btn-tema"
            onClick={() => setTema(tema === "escuro" ? "claro" : "escuro")}
            title="Alternar tema claro/escuro"
          >
            {tema === "escuro" ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="5" />
                <line x1="12" y1="1" x2="12" y2="3" />
                <line x1="12" y1="21" x2="12" y2="23" />
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                <line x1="1" y1="12" x2="3" y2="12" />
                <line x1="21" y1="12" x2="23" y2="12" />
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            )}
          </button>

        </div>
      </nav>

      {/* Toast Flutuante no Topo */}
      {sucesso && <div className="toast toast-sucesso">{sucesso}</div>}
      {erro && <div className="toast toast-erro">{erro}</div>}

      <div className="container">
        {/* Seção Hero inspirada no padrão editorial */}
       <header className="hero-secao">
          {imagensHero.map((img, index) => (
        <div key={img} className={"hero-slide " + (index === indiceHero ? "ativo" : "")} style={{ backgroundImage: `url(${img})` }}/>))}
          <div className="hero-overlay" />

          <div className="hero-conteudo">
            <span className="hero-tag">// CENTRAL DE OPERAÇÕES · TECNOAMF</span>
            <h1 className="hero-titulo">Gestão ágil de chamados e suporte técnico interno.</h1>
            <p className="hero-subtitulo">Registre ocorrências, acompanhe prioridades em tempo real e mantenha o fluxo de atendimento organizado. </p>
            <a href="#novo-chamado" className="hero-btn"> Abrir Novo Chamado ↓</a>
          </div>
        </header>

        <hr className="divisoria" />
        
        <section>
          <h2 className="secao-titulo">Resumo de Chamados</h2>
          <div className="resumo-grid">
            <div className="resumo-card">
              <span className="resumo-numero">{resumo.total}</span>
              <span className="resumo-label">Total</span>
            </div>
            <div className="resumo-card aberto">
              <span className="resumo-numero">{resumo.abertos}</span>
              <span className="resumo-label">Abertos</span>
            </div>
            <div className="resumo-card andamento">
              <span className="resumo-numero">{resumo.emAndamento}</span>
              <span className="resumo-label">Em andamento</span>
            </div>
            <div className="resumo-card concluido">
              <span className="resumo-numero">{resumo.concluidos}</span>
              <span className="resumo-label">Concluídos</span>
            </div>
          </div>
        </section>

        <hr className="divisoria" />

        <form id="novo-chamado" className="card-box" onSubmit={handleCriarChamado}>
          <h2>Abrir Novo Chamado</h2>
          <input
            type="text"
            className="campo"
            placeholder="Título do problema"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            required
          />
          <textarea
            className="campo"
            placeholder="Descrição detalhada"
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            required
            rows={3}
          />
          <div className="linha-flex">
            <input
              type="text"
              className="campo"
              placeholder="Nome do solicitante"
              value={solicitante}
              onChange={(e) => setSolicitante(e.target.value)}
              required
            />
            <select className="campo" value={prioridade} onChange={(e) => setPrioridade(e.target.value)}>
              <option value="baixa">Prioridade: Baixa</option>
              <option value="media">Prioridade: Média</option>
              <option value="alta">Prioridade: Alta</option>
            </select>
          </div>
          <button type="submit" className="btn btn-primario" disabled={enviando}>
            {enviando ? "Enviando..." : "Abrir Chamado"}
          </button>
        </form>

        <section className="card-box">
          <h2>Filtrar Chamados</h2>
          <div className="linha-flex">
            <select className="campo" value={filtroStatus} onChange={(e) => setFiltroStatus(e.target.value)}>
              <option value="">Todos os Status</option>
              <option value="aberto">Aberto</option>
              <option value="em_andamento">Em andamento</option>
              <option value="concluido">Concluído</option>
            </select>

            <select className="campo" value={filtroPrioridade} onChange={(e) => setFiltroPrioridade(e.target.value)}>
              <option value="">Todas as Prioridades</option>
              <option value="baixa">Baixa</option>
              <option value="media">Média</option>
              <option value="alta">Alta</option>
            </select>
          </div>

          {(filtroStatus || filtroPrioridade) && (
            <button className="btn btn-editar" onClick={() => { setFiltroStatus(""); setFiltroPrioridade(""); }}>
              Limpar Filtros
            </button>
          )}
        </section>

        <hr className="divisoria" />

        {carregando ? (
          <p>Carregando chamados...</p>
        ) : (
          <section>
            <h2 style={{ marginBottom: "12px" }}>Chamados ({chamados.length})</h2>
                        {/* Barra de ordenação estilo Gerenciador de Arquivos */}
            <div className="barra-ordenacao">
              <span className="ordenacao-label">Ordenar por:</span>

              <button
                type="button"
                className={"btn-coluna " + (ordenacao.startsWith("id") ? "ativa" : "")}
                onClick={() => alternarOrdenacao("id")}
              >
                <span>ID</span>
                {ordenacao === "id_asc" && <span className="seta-ordem">▲</span>}
                {ordenacao === "id_desc" && <span className="seta-ordem">▼</span>}
              </button>

              <button
                type="button"
                className={"btn-coluna " + (ordenacao.startsWith("urgencia") ? "ativa" : "")}
                onClick={() => alternarOrdenacao("urgencia")}
              >
                <span>Urgência</span>
                {ordenacao === "urgencia_desc" && <span className="seta-ordem">▼</span>}
                {ordenacao === "urgencia_asc" && <span className="seta-ordem">▲</span>}
              </button>
            </div>

            {chamados.length === 0 ? (
              <div className="card-box">Nenhum chamado encontrado com esses filtros.</div>
            ) : (
                            <ul className="lista-chamados">
                {chamadosOrdenados.map((chamado) => (
                  <ChamadoItem
                    key={chamado.id}
                    chamado={chamado}
                    onSalvarEdicao={handleSalvarEdicao}
                    onExcluir={handleExcluirChamado}
                  />
                ))}
              </ul>
            )}
          </section>
        )}
      </div>
    </>
  );
}

export default App;
