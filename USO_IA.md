# Relato de Uso de Inteligência Artificial

Em conformidade com as diretrizes do processo seletivo da **TecnoAMF**, este documento descreve de forma transparente como ferramentas de Inteligência Artificial (Google Gemini) foram utilizadas durante o desenvolvimento deste projeto.

## Como a IA foi utilizada

1. **Arquitetura e Estruturação Inicial:**
   - Apoio na organização das pastas (`backend/` e `frontend/`) e configuração do ambiente de desenvolvimento no Termux (Android).
   - Revisão da estrutura de rotas RESTful no FastAPI (`main.py`), conexão SQLite (`database.py`) e validadores Pydantic (`schemas.py`).

2. **Testes Automatizados:**
   - Auxílio na escrita e validação dos casos de teste com `pytest` e `TestClient` (`test_main.py`).

3. **Frontend e Experiência do Usuário (UX/UI):**
   - Refinamento de estilos CSS (variáveis de tema escuro/claro, seção Hero com carrossel *crossfade*, notificações *toast* flutuantes e barra de ordenação interativa).
   - Depuração de erros de sintaxe JSX e ajustes de responsividade para telas móveis.

4. **Documentação Técnica:**
   - Apoio na estruturação do `README.md` e do `.gitignore`.

## O que foi desenvolvido de forma independente

- **Definição de Requisitos e Design de Interface:** Escolha da identidade visual, paleta de cores, disposição dos cards, ícones SVG e fluxos de interação.
- **Testes Manuais e Validação Funcional:** Execução, depuração e validação de todos os fluxos de criação, filtragem, edição e exclusão de chamados.
- **Respostas Teóricas (`RESPOSTAS.md`):** Elaboradas integralmente sem o uso de Inteligência Artificial, conforme exigido pelo edital.
