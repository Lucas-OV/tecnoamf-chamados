import sqlite3

NOME_BANCO = "chamados.db"

def conectar():
    conexao = sqlite3.connect(NOME_BANCO)
    # Faz o SQLite devolver cada linha parecida com um dicionário (acesso por nome da coluna)
    conexao.row_factory = sqlite3.Row
    return conexao

def criar_tabela():
    conexao = conectar()
    cursor = conexao.cursor()
    
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS chamados (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            titulo TEXT NOT NULL,
            descricao TEXT NOT NULL,
            solicitante TEXT NOT NULL,
            prioridade TEXT NOT NULL,
            status TEXT NOT NULL,
            data_criacao TEXT NOT NULL
        )
    """)
    
    conexao.commit()
    conexao.close()
