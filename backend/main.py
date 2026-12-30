from datetime import datetime
from typing import Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from schemas import ChamadoCreate, ChamadoUpdate, limpar_prioridade, limpar_status
import database

# Garante que a tabela exista assim que o servidor iniciar
database.criar_tabela()

app = FastAPI(title="API de Chamados - TecnoAMF")

# Libera o acesso do Frontend (React) à API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def raiz():
    return {"mensagem": "Servidor rodando com SQLite!"}

@app.get("/chamados")
def listar_chamados(status: Optional[str] = None, prioridade: Optional[str] = None):
    conexao = database.conectar()
    cursor = conexao.cursor()

    query = "SELECT * FROM chamados WHERE 1=1"
    parametros = []

    if status:
        query += " AND status = ?"
        parametros.append(limpar_status(status))

    if prioridade:
        query += " AND prioridade = ?"
        parametros.append(limpar_prioridade(prioridade))

    cursor.execute(query, parametros)
    linhas = cursor.fetchall()
    conexao.close()

    return [dict(linha) for linha in linhas]

@app.get("/chamados/{chamado_id}")
def buscar_chamado(chamado_id: int):
    conexao = database.conectar()
    cursor = conexao.cursor()

    cursor.execute("SELECT * FROM chamados WHERE id = ?", (chamado_id,))
    linha = cursor.fetchone()
    conexao.close()

    if linha is None:
        raise HTTPException(status_code=404, detail="Chamado não encontrado")

    return dict(linha)

@app.post("/chamados", status_code=201)
def criar_chamado(dados: ChamadoCreate):
    conexao = database.conectar()
    cursor = conexao.cursor()

    status_inicial = "aberto"
    data_criacao = datetime.now().isoformat()

    cursor.execute("""
        INSERT INTO chamados (titulo, descricao, solicitante, prioridade, status, data_criacao)
        VALUES (?, ?, ?, ?, ?, ?)
    """, (dados.titulo, dados.descricao, dados.solicitante, dados.prioridade, status_inicial, data_criacao))

    novo_id = cursor.lastrowid
    conexao.commit()
    conexao.close()

    return {
        "id": novo_id,
        "titulo": dados.titulo,
        "descricao": dados.descricao,
        "solicitante": dados.solicitante,
        "prioridade": dados.prioridade,
        "status": status_inicial,
        "data_criacao": data_criacao
    }
@app.put("/chamados/{chamado_id}")
def atualizar_chamado(chamado_id: int, dados: ChamadoUpdate):
    conexao = database.conectar()
    cursor = conexao.cursor()

    # 1. Verifica se o chamado existe
    cursor.execute("SELECT * FROM chamados WHERE id = ?", (chamado_id,))
    chamado_atual = cursor.fetchone()

    if chamado_atual is None:
        conexao.close()
        raise HTTPException(status_code=404, detail="Chamado não encontrado")

    # 2. Pega apenas os campos que foram enviados para atualização
    dados_atualizados = dados.model_dump(exclude_unset=True)

    if dados_atualizados:
        # Monta dinamicamente: "titulo = ?, status = ?"
        colunas = ", ".join([f"{chave} = ?" for chave in dados_atualizados.keys()])
        valores = list(dados_atualizados.values())
        valores.append(chamado_id)

        cursor.execute(f"UPDATE chamados SET {colunas} WHERE id = ?", valores)
        conexao.commit()

    # 3. Busca e devolve o chamado já atualizado
    cursor.execute("SELECT * FROM chamados WHERE id = ?", (chamado_id,))
    chamado_final = dict(cursor.fetchone())
    conexao.close()

    return chamado_final

@app.delete("/chamados/{chamado_id}")
def excluir_chamado(chamado_id: int):
    conexao = database.conectar()
    cursor = conexao.cursor()

    cursor.execute("SELECT * FROM chamados WHERE id = ?", (chamado_id,))
    chamado = cursor.fetchone()

    if chamado is None:
        conexao.close()
        raise HTTPException(status_code=404, detail="Chamado não encontrado")

    cursor.execute("DELETE FROM chamados WHERE id = ?", (chamado_id,))
    conexao.commit()
    conexao.close()

    return {"mensagem": "Chamado excluído com sucesso"}
