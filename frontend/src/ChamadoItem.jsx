import { useState } from "react";

function ChamadoItem({ chamado, onSalvarEdicao, onExcluir }) {
  const [editando, setEditando] = useState(false);
  const [titulo, setTitulo] = useState(chamado.titulo);
  const [descricao, setDescricao] = useState(chamado.descricao);
  const [prioridade, setPrioridade] = useState(chamado.prioridade);
  const [status, setStatus] = useState(chamado.status);

  function abrirEdicao() {
    setTitulo(chamado.titulo);
    setDescricao(chamado.descricao);
    setPrioridade(chamado.prioridade);
    setStatus(chamado.status);
    setEditando(true);
  }

  async function salvar() {
    const ok = await onSalvarEdicao(chamado.id, {
      titulo,
      descricao,
      prioridade,
      status,
    });
    if (ok) setEditando(false);
  }

  const nomesStatus = {
    aberto: "Aberto",
    em_andamento: "Em andamento",
    concluido: "Concluído",
  };

  return (
    <li className="chamado-card">
      {editando ? (
        <div>
          <input
            type="text"
            className="campo"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
          />
          <textarea
            className="campo"
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            rows={2}
          />
          <div className="linha-flex">
            <select className="campo" value={prioridade} onChange={(e) => setPrioridade(e.target.value)}>
              <option value="baixa">Prioridade: Baixa</option>
              <option value="media">Prioridade: Média</option>
              <option value="alta">Prioridade: Alta</option>
            </select>

            <select className="campo" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="aberto">Status: Aberto</option>
              <option value="em_andamento">Status: Em andamento</option>
              <option value="concluido">Status: Concluído</option>
            </select>
          </div>

          <div className="acoes">
            <button className="btn btn-sucesso" onClick={salvar}>Salvar</button>
            <button className="btn btn-editar" onClick={() => setEditando(false)}>Cancelar</button>
          </div>
        </div>
      ) : (
                <div>
          <div className="chamado-topo">
            <span className="chamado-titulo">#{chamado.id} - {chamado.titulo}</span>
          </div>

          <p className="chamado-desc">{chamado.descricao}</p>

          <div className="chamado-badges-linha">
            <div className="badges">
              <span className={"badge badge-" + chamado.prioridade}>{chamado.prioridade}</span>
              <span className={"badge badge-" + chamado.status}>{nomesStatus[chamado.status] || chamado.status}</span>
            </div>
          </div>

          <div className="chamado-rodape">
            <small>Solicitante: <strong>{chamado.solicitante}</strong></small>
            <div className="acoes">
              <button className="btn btn-editar" onClick={abrirEdicao}>Editar</button>
              <button className="btn btn-perigo" onClick={() => onExcluir(chamado.id, chamado.titulo)}>Excluir</button>
            </div>
          </div>
        </div>
      )}
    </li>
  );
}

export default ChamadoItem;
