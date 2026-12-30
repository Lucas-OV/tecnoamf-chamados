from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_criar_chamado_valido():
    payload = {
        "titulo": "Computador não liga na recepção",
        "descricao": "O computador principal da recepção não dá sinal de vídeo ao apertar o botão.",
        "solicitante": "Lucas Vargas",
        "prioridade": "Média"
    }
    resposta = client.post("/chamados", json=payload)
    assert resposta.status_code == 201
    dados = resposta.json()
    assert dados["titulo"] == payload["titulo"]
    assert dados["status"] == "aberto"
    assert "id" in dados

def test_criar_chamado_invalido():
    payload = {
        "titulo": "1234",  # Curto demais (abaixo do min_length)
        "descricao": "123456789",
        "solicitante": "12",
        "prioridade": "Urgente"  # Prioridade não permitida
    }
    resposta = client.post("/chamados", json=payload)
    assert resposta.status_code == 422

def test_buscar_chamado_inexistente():
    resposta = client.get("/chamados/999999")
    assert resposta.status_code == 404
    assert resposta.json()["detail"] == "Chamado não encontrado"
