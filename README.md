# Secretaria — Atendimento Comunitário (Case White-Label)

**Demo ao vivo:** https://agendamento-fraternidade.gabrielribeirodesign.com

> **Demo Interativa de Portfólio (Sem Banco de Dados):**  
> Este repositório serve como **demonstração interativa de UX, UI, fluxos, responsividade e micro-interações** para validação técnica e avaliação de portfólio/recrutamento. Toda a aplicação opera **100% no cliente com dados simulados em memória** (`src/services/mock`), **sem vínculo com banco de dados, autenticação real ou APIs externas** — qualquer alteração (check-ins, novos cadastros, agendamentos ou cancelamentos) é reiniciada ao recarregar a página.

> **Nota de Confidencialidade (Direitos de Contrato / NDA):**  
> Por direitos de contrato e confidencialidade, o nome da instituição real não é mencionado neste repositório nem na interface. O logotipo exibido é **fictício e ilustrativo** (white-label), e a nomenclatura dos serviços e eventos foi anonimizada para apresentação em portfólio — preservando integralmente o design, os fluxos, as animações e o Design System originais.

## O que explorar na demo

- **3 breakpoints reais (Desktop, Tablet e Mobile):** alternância responsiva entre sidebar recolhível, visão de atendimento do dia, formulário em etapas no mobile e listas adaptadas.
- **Fluxos completos em memória:** busca global, check-in rápido com confirmação, novo cadastro, agendamento, reagendamento, cancelamento e exportação CSV por serviço.
- **Micro-interações e acessibilidade:** animações com `motion/react` (incluindo respeito a `prefers-reduced-motion`), navegação por teclado e cobertura automatizada com `axe-core`.
- **Design System 1:1 com Figma:** tokens semânticos gerados a partir de `tokens/figma-tokens.json` e validados por `npm run check:tokens`.

### Serviços (anonimizados)
- **Bem-estar** (`bem-estar`)
- **Saúde Física** (`saude-fisica`)
- **Apoio Psicológico** (`psicologia`)
- **Reabilitação** (`reabilitacao`)
- **Assistência Social** (`assistencia-social`)

## Stack
- React 19 + TypeScript + Vite 8
- Tailwind CSS v4 (tokens semânticos 1:1)
- Motion (`motion/react`)
- Vitest + Testing Library + axe-core

## Como rodar localmente

```bash
npm install
npm run dev          # servidor local de desenvolvimento
```

Outros comandos:
```bash
npm run tokens:build # regera src/styles/tokens.css a partir de tokens/figma-tokens.json
npm run gate         # typecheck + lint + check:tokens + test (161 testes) + build
```
