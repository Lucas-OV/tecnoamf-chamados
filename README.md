# Central de Chamados — TecnoAMF

Sistema Full-Stack de gestão de suporte técnico interno desenvolvido para o processo seletivo de Desenvolvedor Júnior da **TecnoAMF**.

## Tecnologias Utilizadas

- **Backend:** Python, FastAPI, SQLite3, Pydantic e Uvicorn
- **Testes Automatizados:** Pytest e HTTPX (`TestClient`)
- **Frontend:** React, Vite, JavaScript (ES6+) e CSS3 (responsivo com temas escuro e claro)

## Funcionalidades Principais

- **CRUD Completo de Chamados:** Criação, listagem, consulta individual, edição inline e exclusão com confirmação.
- **Validação e Normalização de Dados:** Bloqueio de campos vazios ou apenas com espaços, validação de tamanho mínimo e aceitação flexível de variações de gênero/acentuação na API.
- **Painel de Resumo em Tempo Real:** Contadores dinâmicos de chamados totais, abertos, em andamento e concluídos.
- **Filtros e Ordenação Interativa:** Filtragem por status e prioridade, além de ordenação instantânea por **ID** e **Urgência**.
- **Interface Moderna e Responsiva:** Tema escuro como padrão com alternância para tema claro, navbar fixa inteligente, seção Hero com carrossel *crossfade* e notificações *toast* flutuantes.

---

## Como Executar o Projeto

### 1. Backend (API FastAPI)

```bash
cd backend
python -m venv venv
source venv/bin/activate  # No Windows: venv\Scripts\activate
pip install fastapi uvicorn pydantic pytest httpx
uvicorn main:app --reload
```

- API disponível em: `http://127.0.0.1:8000`
- Documentação interativa (Swagger): `http://127.0.0`

### 2. Testes Automatizados (`pytest`)

Com o ambiente virtual do backend ativado:

```bash
cd backend
pytest
```

### 3. Frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev
```

- Acesse no navegador o endereço exibido no terminal (geralmente `http://localhost:5173`).

---

## Endpoints da API

- `POST /chamados` — Cria um novo chamado
- `GET /chamados` — Lista todos os chamados (filtros opcionais `?status=` e `?prioridade=`)
- `GET /chamados/{id}` — Busca um chamado específico pelo ID
- `PUT /chamados/{id}` — Atualiza os dados, prioridade ou status de um chamado
- `DELETE /chamados/{id}` — Remove um chamado do banco de dados
